import React, { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import {
  Path,
  Shape,
  ExtrudeGeometry,
  EdgesGeometry,
  LineSegments,
  LineBasicMaterial,
  MeshLambertMaterial,
} from 'three';

//
// ————— DATA TYPES —————
//

interface Vec2 {
  x: number;
  y: number;
}

interface ApartmentFootprint {
  id: string;
  outline: Vec2[];
  holes?: Vec2[][];
}

export interface FloorData {
  id: string;
  height: number;
  apartments: ApartmentFootprint[];
}

interface Overlay3DProps {
  floorsData: FloorData[];
  rotationDeg: number;
  opacity?: number;
  cellSize?: number;    // scale factor: how many world‐units per "coordinate unit"
  tiltDeg?: number;
  fovDeg?: number;
  xOffset?: number;
  yOffset?: number;
  zOffset?: number;
  gridWidth?: number;
  gridHeight?: number;
  minWidth?: number;
  minHeight?: number;

  // ← NEW: Called whenever the mouse is over an apartment (or `null` if none)
  onApartmentHover?: (info: {
    aptId: string;
    floorIndex: number;
    clientX: number;
    clientY: number;
  } | null) => void;

  // ← NEW: Called whenever an apartment is clicked
  onApartmentClick?: (info: {
    aptId: string;
    floorIndex: number;
  }) => void;
}

export const Overlay3D: React.FC<Overlay3DProps> = ({
  floorsData,
  rotationDeg,
  opacity = 0.8,
  cellSize = 0.65,
  tiltDeg = 14.5,
  fovDeg = 8,
  xOffset = -0.12,
  yOffset = -0.28,
  zOffset = -1.49,
  gridWidth = 8,
  gridHeight = 10,
  minWidth = 300,
  minHeight = 200,
  onApartmentHover,   // ← NEW
  onApartmentClick,   // ← NEW
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  // Scene / camera / renderer refs
  const sceneRef = useRef<THREE.Scene>();
  const cameraRef = useRef<THREE.PerspectiveCamera>();
  const rendererRef = useRef<THREE.WebGLRenderer>();
  const buildingGroupRef = useRef<THREE.Group>();
  const apartmentMeshesRef = useRef<Map<string, THREE.Mesh>>(new Map());

  // Track hover/selection
  const hoveredApartmentRef = useRef<string | null>(null);
  const selectedAptRef = useRef<string | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const rotationRef = useRef<number>(rotationDeg);

  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  const centerOffsetX = gridWidth / 2;
  const centerOffsetY = gridHeight / 2;

  const BASE_COLOR = 0x303030;
  const HOVER_COLOR = 0x00ffff;
  const SELECT_COLOR = 0xffcc00;

  useEffect(() => {
    rotationRef.current = rotationDeg;
  }, [rotationDeg]);

  // Responsive resize
  const handleResize = useCallback(() => {
    if (!mountRef.current || !cameraRef.current || !rendererRef.current) return;
    const containerWidth = mountRef.current.clientWidth;
    const containerHeight = mountRef.current.clientHeight;
    const width = Math.max(containerWidth, minWidth);
    const height = Math.max(containerHeight, minHeight);
    rendererRef.current.setSize(width, height);
    cameraRef.current.aspect = width / height;
    cameraRef.current.updateProjectionMatrix();
  }, [minWidth, minHeight]);

  // Reposition group when offsets change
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
    renderer.setClearColor(0x000000, 0); // transparent
    renderer.domElement.style.background = 'transparent';
    rendererRef.current = renderer;
    mountDiv.appendChild(renderer.domElement);

    if (window.ResizeObserver) {
      resizeObserverRef.current = new ResizeObserver(() => {
        requestAnimationFrame(() => {
          handleResize();
        });
      });
      resizeObserverRef.current.observe(mountDiv);
    }
    window.addEventListener('resize', handleResize);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1);
    scene.add(ambientLight);
    const dirLight = new THREE.DirectionalLight(0xffffff, 1);
    dirLight.position.set(50, 50, 100);
    scene.add(dirLight);

    const buildingGroup = new THREE.Group();
    // initial offset & rotation
    {
      const initialRotRad = THREE.MathUtils.degToRad(rotationDeg);
      const initDx = Math.cos(initialRotRad) * xOffset - Math.sin(initialRotRad) * yOffset;
      const initDy = Math.sin(initialRotRad) * xOffset + Math.cos(initialRotRad) * yOffset;
      buildingGroup.position.set(initDx, initDy, zOffset);
    }
    buildingGroupRef.current = buildingGroup;
    scene.add(buildingGroup);

    const borderMaterial = new LineBasicMaterial({ color: 0xFFFFFF, linewidth: 2 });

    //
    // ————— BUILD FLOORS & APARTMENTS —————
    //
    let cumulativeHeight = 0;

    floorsData.forEach((floor, fIndex) => {
      floor.apartments.forEach((apt) => {
        // 1) Build a THREE.Shape from apt.outline
        const shape = new Shape();
        const pts = apt.outline.map((p) => ({
          x: (p.x - centerOffsetX) * cellSize,
          y: (p.y - centerOffsetY) * cellSize,
        }));
        shape.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          shape.lineTo(pts[i].x, pts[i].y);
        }
        shape.lineTo(pts[0].x, pts[0].y);

        // 2) Add holes (if any)
        if (apt.holes) {
          apt.holes.forEach((holePts) => {
            const holePath = new Path();
            const hpts = holePts.map((p) => ({
              x: (p.x - centerOffsetX) * cellSize,
              y: (p.y - centerOffsetY) * cellSize,
            }));
            holePath.moveTo(hpts[0].x, hpts[0].y);
            for (let j = 1; j < hpts.length; j++) {
              holePath.lineTo(hpts[j].x, hpts[j].y);
            }
            holePath.lineTo(hpts[0].x, hpts[0].y);
            shape.holes.push(holePath);
          });
        }

        // 3) Extrude
        const extrudeSettings: THREE.ExtrudeGeometryOptions = {
          depth: floor.height,
          bevelEnabled: false,
        };
        const geom3d = new ExtrudeGeometry(shape, extrudeSettings);
        geom3d.translate(0, 0, cumulativeHeight);

        // 4) Create mesh
        const mat = new MeshLambertMaterial({ color: BASE_COLOR });
        const aptMesh = new THREE.Mesh(geom3d, mat);
        aptMesh.userData = {
          aptId: apt.id,
          floorIndex: fIndex,
          isApartment: true,
        };
        buildingGroup.add(aptMesh);
        apartmentMeshesRef.current.set(`${fIndex}_${apt.id}`, aptMesh);

        // 5) Draw outline
        const edgesGeo = new EdgesGeometry(geom3d);
        const outline = new LineSegments(edgesGeo, borderMaterial);
        buildingGroup.add(outline);
      });
      cumulativeHeight += floor.height;
    });

    //
    // ————— INTERACTION HANDLERS —————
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

      // Only intersect objects where userData.isApartment === true
      const hits = raycasterRef.current
        .intersectObjects(buildingGroupRef.current.children, true)
        .filter((h) => (h.object.userData as any).isApartment);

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

        // ← NEW: notify parent about hover (with mouse position)
        if (onApartmentHover) {
          onApartmentHover({
            aptId,
            floorIndex,
            clientX: event.clientX,
            clientY: event.clientY,
          });
        }

        return;
      }

      // No hits → clear previous hover visuals & notify parent
      if (hoveredApartmentRef.current) {
        const [fI, aI] = hoveredApartmentRef.current.split('_');
        if (selectedAptRef.current !== aI) {
          updateApartmentColor(aI, parseInt(fI), BASE_COLOR);
        }
        hoveredApartmentRef.current = null;
      }
      if (onApartmentHover) {
        onApartmentHover(null);
      }
    };

    const onClick = () => {
      if (!hoveredApartmentRef.current) return;
      const [fI, aI] = hoveredApartmentRef.current.split('_');
      const floorIndex = parseInt(fI);
      const aptId = aI;

      if (selectedAptRef.current === aptId) {
        // Deselect
        updateApartmentColor(aptId, floorIndex, BASE_COLOR);
        selectedAptRef.current = null;
      } else {
        // Clear previous selection
        if (selectedAptRef.current) {
          apartmentMeshesRef.current.forEach((mesh) => {
            if (mesh.userData.aptId === selectedAptRef.current) {
              updateApartmentColor(
                selectedAptRef.current!,
                mesh.userData.floorIndex,
                BASE_COLOR
              );
            }
          });
        }
        // Select new
        selectedAptRef.current = aptId;
        apartmentMeshesRef.current.forEach((mesh) => {
          if (mesh.userData.aptId === aptId) {
            updateApartmentColor(aptId, mesh.userData.floorIndex, SELECT_COLOR);
          }
        });
      }

      // ← NEW: notify parent about the click
      if (onApartmentClick) {
        onApartmentClick({ aptId, floorIndex });
      }
    };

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
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onClick);
      window.removeEventListener('resize', handleResize);
      if (resizeObserverRef.current) {
        resizeObserverRef.current.disconnect();
        resizeObserverRef.current = null;
      }
      renderer.dispose();
      if (mountDiv.contains(renderer.domElement)) {
        mountDiv.removeChild(renderer.domElement);
      }
    };
  }, [
    // Fix here
    // floorsData,
    // rotationDeg,
    // tiltDeg,
    // fovDeg,
    // xOffset,
    // yOffset,
    // zOffset,
    // cellSize,
    // gridWidth,
    // gridHeight,
    // handleResize,
    // minWidth,
    // minHeight,
    // onApartmentHover,  // ← include in deps
    // onApartmentClick,  // ← include in deps
  ]);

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
