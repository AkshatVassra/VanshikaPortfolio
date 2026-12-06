"use client";

import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, MeshTransmissionMaterial, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

function LuxuryRoom({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  const groupRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        mouse.current.x * 0.3,
        0.05
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        mouse.current.y * 0.1,
        0.05
      );
    }
    if (lightRef.current) {
      lightRef.current.position.x = mouse.current.x * 3;
      lightRef.current.position.y = 2 + mouse.current.y * 2;
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <pointLight ref={lightRef} position={[2, 3, 2]} intensity={2.5} color="#00f0ff" />
      <spotLight position={[-5, 5, 5]} angle={0.3} penumbra={1} intensity={1.5} color="#0088ff" />

      <group ref={groupRef}>
        {/* Floor */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} receiveShadow>
          <planeGeometry args={[12, 12]} />
          <meshStandardMaterial color="#050505" roughness={0.1} metalness={0.8} />
        </mesh>

        {/* Back wall */}
        <mesh position={[0, 1, -3]} receiveShadow>
          <boxGeometry args={[10, 5, 0.15]} />
          <meshStandardMaterial color="#0a0a0a" roughness={0.8} />
        </mesh>

        {/* Feature panel with neon trim */}
        <mesh position={[0, 1.2, -2.92]}>
          <boxGeometry args={[4, 2.5, 0.08]} />
          <meshStandardMaterial color="#00f0ff" roughness={0.1} metalness={0.9} emissive="#00f0ff" emissiveIntensity={0.2} />
        </mesh>

        {/* Floating tech base */}
        <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5}>
          <mesh position={[0, -0.5, 0]} castShadow>
            <boxGeometry args={[3, 0.2, 2.2]} />
            <meshStandardMaterial color="#050505" roughness={0.2} metalness={0.8} />
          </mesh>
        </Float>

        {/* Glowing floating core */}
        <Float speed={3} rotationIntensity={0.5} floatIntensity={1}>
          <mesh position={[0, 0.5, 0]} castShadow>
            <octahedronGeometry args={[0.8, 0]} />
            <meshStandardMaterial color="#0088ff" roughness={0.1} metalness={0.5} emissive="#0088ff" emissiveIntensity={0.8} wireframe />
          </mesh>
        </Float>

        {/* Floating data cubes */}
        {[-1.5, 1.5].map((x, i) => (
          <Float key={i} speed={2} rotationIntensity={1} floatIntensity={1}>
            <mesh position={[x, 0, -1]} castShadow>
              <boxGeometry args={[0.4, 0.4, 0.4]} />
              <meshStandardMaterial color="#00f0ff" roughness={0.2} emissive="#00f0ff" emissiveIntensity={0.4} wireframe />
            </mesh>
          </Float>
        ))}

        {/* Glass orb */}
        <mesh position={[2, -0.4, 1]} castShadow>
          <sphereGeometry args={[0.4, 32, 32]} />
          <MeshTransmissionMaterial
            backside
            samples={4}
            thickness={0.5}
            chromaticAberration={0.1}
            anisotropy={0.3}
            distortion={0.2}
            distortionScale={0.2}
            temporalDistortion={0.1}
            color="#00f0ff"
          />
        </mesh>

        {/* Ambient neon light */}
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2} />
        </mesh>
      </group>

      <ContactShadows position={[0, -1.49, 0]} opacity={0.6} scale={10} blur={2} color="#00f0ff" />
      <Environment preset="apartment" />
    </>
  );
}

function Scene({ mouse }: { mouse: React.MutableRefObject<{ x: number; y: number }> }) {
  return (
    <LuxuryRoom mouse={mouse} />
  );
}

export function LuxuryRoom3D() {
  const mouse = useRef({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    mouse.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  return (
    <div className="absolute inset-0" onMouseMove={handleMouseMove}>
      <Suspense fallback={<div className="w-full h-full bg-warm-beige/30 animate-pulse" />}>
        <Canvas
          camera={{ position: [0, 1, 6], fov: 45 }}
          shadows
          dpr={[1, 1.5]}
          gl={{ antialias: true, alpha: true }}
        >
          <Scene mouse={mouse} />
        </Canvas>
      </Suspense>
    </div>
  );
}
