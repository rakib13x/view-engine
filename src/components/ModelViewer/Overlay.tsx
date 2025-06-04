import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { Path, Shape, ExtrudeGeometry, EdgesGeometry, LineSegments, LineBasicMaterial, MeshLambertMaterial } from 'three';

//
// ————— DATA TYPES —————
//

/** A 2D point in building coordinates (e.g. meters or grid units). */
interface Vec2 {
  x: number;
  y: number;
}

/** One apartment's footprint: an outer polygon + optional holes. */
interface ApartmentFootprint {
  id: string;

  /** Outer boundary, in clockwise or CCW order. */
  outline: Vec2[];

  /** Optional array of "inner holes" if the apartment has a courtyard/indent. */
  holes?: Vec2[][];
}

/** One floor's worth of data: height + arbitrary footprints. */
export interface FloorData {
  id: string;
  height: number;                 // vertical height of this floor
  apartments: ApartmentFootprint[];  // list of apartments on this floor
}

/** Props for the Overlay3D component. */
interface Overlay3DProps {
  floorsData: FloorData[];
  rotationDeg: number;
  opacity?: number;
  cellSize?: number;    // scale factor: how many world-units per "coordinate unit" in Vec2
  tiltDeg?: number;
  fovDeg?: number;
  xOffset?: number;
  yOffset?: number;
  zOffset?: number;
  gridWidth?: number;   // width of your coordinate grid (e.g., 8)
  gridHeight?: number;  // height of your coordinate grid (e.g., 10)
  minWidth?: number;    // minimum width in pixels (default: 300)
  minHeight?: number;   // minimum height in pixels (default: 200)
}

export const Overlay3D: React.FC<Overlay3DProps> = ({
  floorsData,
  rotationDeg,
  opacity = 0.3,
  cellSize = 0.65,    // interpret each Vec2 "1 unit" as 1 world-unit by default
  tiltDeg = 12,
  fovDeg = 8,
  xOffset = -0.2,
  yOffset = -0.15,
  zOffset = -1.4,
  gridWidth = 8,    // default grid dimensions
  gridHeight = 10,
  minWidth = 300,   // minimum width in pixels
  minHeight = 200,  // minimum height in pixels
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Scene / camera / renderer refs
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const buildingGroupRef = useRef<THREE.Group>();

  // We'll keep a map from "floorIndex_apartmentId" → Mesh, so we can change colors
  const apartmentMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());
  
  // Track hover/selection
  const hoveredApartmentRef = useRef<string | null>(null);
  const selectedAptRef = useRef<string | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const rotationRef = useRef<number>(rotationDeg);

  // ResizeObserver ref for responsive behavior
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // Calculate center offsets for coordinate system centering
  const centerOffsetX = gridWidth / 2;
  const centerOffsetY = gridHeight / 2;

  // Colors
  const BASE_COLOR = 0x303030;
  const HOVER_COLOR = 0x00ffff;
  const SELECT_COLOR = 0xffcc00;

  // Keep rotationRef in sync with props.rotationDeg
  useEffect(() => {
    rotationRef.current = rotationDeg;
  }, [rotationDeg]);

  // Responsive resize handler
  const handleResize = useCallback(() => {
    if (!mountRef.current || !cameraRef.current || !rendererRef.current) return;
    
    const containerWidth = mountRef.current.clientWidth;
    const containerHeight = mountRef.current.clientHeight;
    
    // Apply minimum width and height constraints
    const width = Math.max(containerWidth, minWidth);
    const height = Math.max(containerHeight, minHeight);
    
    // Update renderer size
    rendererRef.current.setSize(width, height);
    
    // Update camera aspect ratio
    cameraRef.current.aspect = width / height;
    cameraRef.current.updateProjectionMatrix();
  }, [minWidth, minHeight]);

  // If xOffset / yOffset / zOffset change, reposition the group
  useEffect(() => {
    if (!buildingGroupRef.current) return;
    const rotRad = THREE.MathUtils.degToRad(rotationDeg);
    const dx = Math.cos(rotRad) * xOffset - Math.sin(rotRad) * yOffset;
    const dy = Math.sin(rotRad) * xOffset + Math.cos(rotRad) * yOffset;
    buildingGroupRef.current.position.set(dx, dy, zOffset);
  }, [xOffset, yOffset, zOffset, rotationDeg]);

  useEffect(() => {
    if (!mountRef.current) return;

    //
    // ————— SCENE / CAMERA / RENDERER SETUP —————
    //
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const mountDiv = mountRef.current;
    const containerWidth = mountDiv.clientWidth;
    const containerHeight = mountDiv.clientHeight;
    
    // Apply minimum width and height constraints
    const width = Math.max(containerWidth, minWidth);
    const height = Math.max(containerHeight, minHeight);

    const camera = new THREE.PerspectiveCamera(fovDeg, width / height, 0.1, 1000);
    const tiltRad = THREE.MathUtils.degToRad(tiltDeg);
    const distance = 50;
    camera.position.set(
      0,
      -Math.cos(tiltRad) * distance,
      Math.sin(tiltRad) * distance
    );
    camera.lookAt(0, 0, 0);
    camera.up.set(0, 0, 1);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0); // transparent background
    renderer.domElement.style.background = 'transparent';
    rendererRef.current = renderer;
    mountDiv.appendChild(renderer.domElement);

    // Set up ResizeObserver for responsive behavior
    if (window.ResizeObserver) {
      resizeObserverRef.current = new ResizeObserver((entries) => {
        // Use requestAnimationFrame to avoid potential infinite loops
        requestAnimationFrame(() => {
          handleResize();
        });
      });
      resizeObserverRef.current.observe(mountDiv);
    }

    // Fallback to window resize for older browsers
    window.addEventListener('resize', handleResize);

    // Simple lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(50, 50, 100);
    scene.add(dirLight);

    // The group that will hold all floors/apartments
    const buildingGroup = new THREE.Group();
    // Apply initial offset & rotation
    {
      const initialRotRad = THREE.MathUtils.degToRad(rotationDeg);
      const initDx = Math.cos(initialRotRad) * xOffset - Math.sin(initialRotRad) * yOffset;
      const initDy = Math.sin(initialRotRad) * xOffset + Math.cos(initialRotRad) * yOffset;
      buildingGroup.position.set(initDx, initDy, zOffset);
    }
    buildingGroupRef.current = buildingGroup;
    scene.add(buildingGroup);

    // Shared material for outlines (borders)
    const borderMaterial = new LineBasicMaterial({ color: 0xFFFFFF, linewidth: 2 });

    //
    // ————— BUILD FLOORS & APARTMENTS —————
    //
    // We will stack each floor vertically. cumulativeHeight tracks the z-offset of each floor.
    let cumulativeHeight = 0;

    floorsData.forEach((floor, fIndex) => {
      // For each apartment, we collect its 2D shape and extrude it.
      floor.apartments.forEach((apt) => {
        // 1) Build a THREE.Shape from apt.outline with centered coordinates
        const shape = new Shape();
        const pts = apt.outline.map((p) => ({ 
          x: (p.x - centerOffsetX) * cellSize, 
          y: (p.y - centerOffsetY) * cellSize 
        }));
        // Move to first point
        shape.moveTo(pts[0].x, pts[0].y);
        // Draw edges
        for (let i = 1; i < pts.length; i++) {
          shape.lineTo(pts[i].x, pts[i].y);
        }
        // Close the loop explicitly
        shape.lineTo(pts[0].x, pts[0].y);

        // 2) If there are holes, add them as Paths with centered coordinates
        if (apt.holes) {
          apt.holes.forEach((holePts) => {
            const holePath = new Path();
            const hpts = holePts.map((p) => ({ 
              x: (p.x - centerOffsetX) * cellSize, 
              y: (p.y - centerOffsetY) * cellSize 
            }));
            holePath.moveTo(hpts[0].x, hpts[0].y);
            for (let j = 1; j < hpts.length; j++) {
              holePath.lineTo(hpts[j].x, hpts[j].y);
            }
            holePath.lineTo(hpts[0].x, hpts[0].y);
            shape.holes.push(holePath);
          });
        }

        // 3) Extrude the shape up by floor.height
        const extrudeSettings: THREE.ExtrudeGeometryOptions = {
          depth: floor.height, // this floor's height in world units
          bevelEnabled: false,
        };
        const geom3d = new ExtrudeGeometry(shape, extrudeSettings);

        // Because by default ExtrudeGeometry sits "above" the XY plane starting at Z=0,
        // we need to raise it so that it sits on top of the previous floors:
        geom3d.translate(0, 0, cumulativeHeight);

        // 4) Create the apartment mesh
        const mat = new MeshLambertMaterial({ color: BASE_COLOR });
        const aptMesh = new THREE.Mesh(geom3d, mat);
        aptMesh.userData = { 
          aptId: apt.id, 
          floorIndex: fIndex, 
          isApartment: true 
        };
        buildingGroup.add(aptMesh);
        apartmentMeshesRef.current.set(`${fIndex}_${apt.id}`, aptMesh);

        // 5) Draw the outline (only exterior edges remain)
        const edgesGeo = new EdgesGeometry(geom3d);
        const outline = new LineSegments(edgesGeo, borderMaterial);
        buildingGroup.add(outline);
      });

      cumulativeHeight += floor.height; // stack next floor on top
    });

    //
    // ————— INTERACTION HANDLERS (Hover & Click) —————
    //
    const updateApartmentColor = (aptId: string, fIndex: number, color: number) => {
      const key = `${fIndex}_${aptId}`;
      const mesh = apartmentMeshesRef.current.get(key);
      if (mesh) {
        (mesh.material as MeshLambertMaterial).color.set(color);
      }
    };

    const onMouseMove = (event: MouseEvent) => {
      if (!cameraRef.current || !rendererRef.current || !buildingGroupRef.current) return;
      const rect = rendererRef.current.domElement.getBoundingClientRect();
      const mx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const my = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      mouseRef.current.set(mx, my);
      raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);

      // Only intersect objects with userData.isApartment = true
      const hits = raycasterRef.current
        .intersectObjects(buildingGroupRef.current.children, true)
        .filter((h) => h.object.userData.isApartment);

      if (hits.length > 0) {
        const mesh = hits[0].object as THREE.Mesh;
        const { aptId, floorIndex } = mesh.userData;

        // Reset previous hover if it wasn't selected
        if (hoveredApartmentRef.current) {
          const [prevF, prevA] = hoveredApartmentRef.current.split('_');
          if (selectedAptRef.current !== prevA) {
            updateApartmentColor(prevA, parseInt(prevF), BASE_COLOR);
          }
        }

        // If this apt isn't already selected, color it HOVER_COLOR
        if (selectedAptRef.current !== aptId) {
          updateApartmentColor(aptId, floorIndex, HOVER_COLOR);
        }
        hoveredApartmentRef.current = `${floorIndex}_${aptId}`;
        return;
      }

      // No hits → clear previous hover
      if (hoveredApartmentRef.current) {
        const [fI, aI] = hoveredApartmentRef.current.split('_');
        if (selectedAptRef.current !== aI) {
          updateApartmentColor(aI, parseInt(fI), BASE_COLOR);
        }
        hoveredApartmentRef.current = null;
      }
    };

    const onClick = () => {
      if (!hoveredApartmentRef.current) return;
      const [fI, aI] = hoveredApartmentRef.current.split('_');

      if (selectedAptRef.current === aI) {
        // Deselect
        updateApartmentColor(aI, parseInt(fI), BASE_COLOR);
        selectedAptRef.current = null;
      } else {
        // Clear previous selection
        if (selectedAptRef.current) {
          apartmentMeshesRef.current.forEach((mesh) => {
            if (mesh.userData.aptId === selectedAptRef.current) {
              updateApartmentColor(selectedAptRef.current!, mesh.userData.floorIndex, BASE_COLOR);
            }
          });
        }
        // Select new apartment
        selectedAptRef.current = aI;
        apartmentMeshesRef.current.forEach((mesh) => {
          if (mesh.userData.aptId === aI) {
            updateApartmentColor(aI, mesh.userData.floorIndex, SELECT_COLOR);
          }
        });
      }
    };

    // Add event listeners to the renderer's canvas instead of window for better scoping
    const canvas = renderer.domElement;
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onClick);

    //
    // ————— RENDER LOOP —————
    //
    const animate = () => {
      requestAnimationFrame(animate);
      if (buildingGroupRef.current) {
        buildingGroupRef.current.rotation.z = THREE.MathUtils.degToRad(rotationRef.current);
      }
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };
    animate();

    return () => {
      // Clean up event listeners
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      
      // Clean up ResizeObserver
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      
      // Clean up Three.js resources
      renderer.dispose();
      if (mountDiv.contains(renderer.domElement)) {
        mountDiv.removeChild(renderer.domElement);
      }
    };
      }, [floorsData, rotationDeg, tiltDeg, fovDeg, xOffset, yOffset, zOffset, cellSize, gridWidth, gridHeight, handleResize, minWidth, minHeight]);

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity,
        minWidth: `${minWidth}px`,
        minHeight: `${minHeight}px`,
      }}
    >
      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '100%',
          background: 'transparent',
          pointerEvents: 'auto',
          minWidth: `${minWidth}px`,
          minHeight: `${minHeight}px`,
        }}
      />
    </div>
  );
};