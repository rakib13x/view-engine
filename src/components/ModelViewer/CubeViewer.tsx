import { Canvas, useLoader } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function Panorama() {
  // 1. load the single-png
  const texture = useLoader(THREE.TextureLoader, '/cubemaps/panorama_image.png');

  // 2. set the mapping so it’s treated as a 360° equirectangular map
  texture.mapping = THREE.EquirectangularReflectionMapping;

  // if you want it as a reflection map on objects, also set:
  // texture.encoding = THREE.sRGBEncoding;

  if (!texture) {
    return (
      <Html center style={{ color: 'white', fontSize: '1.2em' }}>
        Loading panorama…
      </Html>
    );
  }

  return (
    <>
      {/* A) apply it as the scene background */}
      <primitive object={texture} attach="background" />

      {/* B) also draw an inverted sphere so you can see it up-close */}
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[500, 60, 40]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>
    </>
  );
}

export default function CubeViewer() {
  return (
    <div style={{ width: '100%', height: '100vh' }}>
      <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }}>
        <Panorama />
        <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
