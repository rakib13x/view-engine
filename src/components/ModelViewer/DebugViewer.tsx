import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';

export default function DebugViewer() {
  return (
    <div style={{ width: '100%', height: '100vh', background: '#444' }}>
      <Canvas camera={{ position: [3, 3, 3], fov: 75 }}>
        {/* a simple red cube */}
        <mesh>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial color="red" />
        </mesh>
        <OrbitControls />
      </Canvas>
    </div>
  );
}
