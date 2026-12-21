import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import {
    OrbitControls,
    Environment,
    useGLTF,
} from "@react-three/drei";

function Model() {
    const { scene } = useGLTF("/models/Logo.glb");

    return <primitive object={scene} scale={2} />;
}

export default function Logo() {
    return (
        <div className="absolute inset-0 z-0 pointer-events-none">
            <Canvas
                camera={{
                    position: [0, 1, 8],
                    fov: 40,
                }}
            >
                {/* Base illumination */}
                <ambientLight intensity={0.6} />

                {/* Soft front light */}
                <directionalLight
                    position={[5, 4, 5]}
                    intensity={0.8}
                    color="#ffffff"
                />

                {/* Purple backlight */}
                <pointLight
                    position={[0, 2, -4]}
                    intensity={45}
                    color="#9333ea"
                    distance={15}
                    decay={2}
                />

                {/* Purple side light */}
                <pointLight
                    position={[-4, 1, -2]}
                    intensity={30}
                    color="#a855f7"
                    distance={12}
                    decay={2}
                />

                {/* Lavender highlight */}
                <pointLight
                    position={[4, 2, 0]}
                    intensity={20}
                    color="#c084fc"
                    distance={12}
                    decay={2}
                />

                <Suspense fallback={null}>
                    <Model />
                    <Environment
                        preset="city"
                        environmentIntensity={0.35}
                    />
                </Suspense>

                <OrbitControls
                    enableZoom={false}
                    enablePan={false}
                    autoRotate
                    autoRotateSpeed={2}
                />
            </Canvas>
        </div>
    );
}