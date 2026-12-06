import * as THREE from "three";
import { useRef, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/**
 * Pure Three.js physics simulation — no Rapier WASM needed.
 * Replicates the exact same behavior: spheres with zero-gravity,
 * central attraction, damping, and pointer-based repulsion.
 */

function getPaddedTexture(url: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#111111';
  ctx.fillRect(0, 0, 1024, 1024);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;
  
  const img = new Image();
  img.onload = () => {
    // Get edge color (sample top-left corner)
    ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1);
    const pixel = ctx.getImageData(0, 0, 1, 1).data;
    ctx.fillStyle = `rgb(${pixel[0]}, ${pixel[1]}, ${pixel[2]})`;
    ctx.fillRect(0, 0, 1024, 1024);
    
    // Draw sticker in the middle (front of sphere)
    // Spherical UV mapping maps X to 2*PI*R and Y to PI*R. 
    // To make it look square on the equator, height must be 2x width!
    const sizeX = 200;
    const sizeY = 400; 
    ctx.drawImage(img, 512 - sizeX/2, 512 - sizeY/2, sizeX, sizeY);
    
    // Draw sticker on the edges (back of sphere)
    ctx.drawImage(img, 0 - sizeX/2, 512 - sizeY/2, sizeX, sizeY);
    ctx.drawImage(img, 1024 - sizeX/2, 512 - sizeY/2, sizeX, sizeY);
    
    texture.needsUpdate = true;
  };
  img.src = url;
  
  return texture;
}

const softwareTools = [
  { text: "AutoCAD", file: "AutoCAD.png" },
  { text: "Revit", file: "Revit.png" },
  { text: "SketchUp", file: "SketchUp.png" },
  { text: "3ds Max", file: "3dsMax.png" },
  { text: "Lumion", file: "Lumion.png" },
  { text: "Enscape", file: "Enscape.png" },
  { text: "V-Ray", file: "VRay.png" },
  { text: "Ps", file: "Ps.png" },
];

const SPHERE_COUNT = 26;
const sphereGeometry = new THREE.SphereGeometry(1, 28, 28);

interface BallState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  scale: number;
  materialIndex: number;
  rotation: THREE.Euler;
  angularVel: THREE.Vector3;
}

function initBalls(): BallState[] {
  const r = THREE.MathUtils.randFloatSpread;
  return Array.from({ length: SPHERE_COUNT }, () => ({
    // Spawn them directly in the center area rather than far below
    position: new THREE.Vector3(r(15), r(15), r(15)),
    velocity: new THREE.Vector3(r(2), r(2), r(2)),
    scale: [0.7, 1, 0.8, 1, 1][Math.floor(Math.random() * 5)],
    materialIndex: Math.floor(Math.random() * softwareTools.length),
    rotation: new THREE.Euler(0.3, 1, 1),
    angularVel: new THREE.Vector3(
      THREE.MathUtils.randFloatSpread(1),
      THREE.MathUtils.randFloatSpread(1),
      THREE.MathUtils.randFloatSpread(1)
    ),
  }));
}

function PhysicsBalls({
  materials,
  isActive,
}: {
  materials: THREE.MeshPhysicalMaterial[];
  isActive: boolean;
}) {
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ballStates = useRef<BallState[]>(initBalls());
  const pointerWorld = useRef(new THREE.Vector3(100, 100, 100));
  const { viewport } = useThree();

  // Track pointer in world coords
  useFrame(({ pointer }) => {
    pointerWorld.current.set(
      (pointer.x * viewport.width) / 2,
      (pointer.y * viewport.height) / 2,
      0
    );
  });

  const tmpVec = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    if (!isActive) return;
    const delta = Math.min(rawDelta, 0.1);
    const balls = ballStates.current;
    const ptrPos = pointerWorld.current;

    for (let i = 0; i < balls.length; i++) {
      const ball = balls[i];
      const mesh = meshRefs.current[i];
      if (!mesh) continue;

      // 1. Central attraction (pull towards origin)
      tmpVec.copy(ball.position).normalize().multiplyScalar(-150 * delta * ball.scale);
      // Apply attraction as impulse to velocity
      ball.velocity.x += tmpVec.x * delta * 3;
      ball.velocity.y += tmpVec.y * delta * 3;
      ball.velocity.z += tmpVec.z * delta * 3;

      // 2. Pointer repulsion (push away from mouse cursor)
      tmpVec.copy(ball.position).sub(ptrPos);
      // Ignore Z distance to make the 2D cursor push more reliably
      tmpVec.z = 0; 
      const distSq = tmpVec.lengthSq();
      const pointerRadius = 1.8;
      if (distSq < pointerRadius * pointerRadius * 4 && distSq > 0.01) {
        const dist = Math.sqrt(distSq);
        const force = (1 - dist / (pointerRadius * 2)) * 60 * delta;
        tmpVec.normalize().multiplyScalar(force);
        // Add some Z variation so they don't just push in 2D
        tmpVec.z = (Math.random() - 0.5) * 2;
        ball.velocity.add(tmpVec);
      }

      // 3. Ball-ball collision
      for (let j = i + 1; j < balls.length; j++) {
        const other = balls[j];
        tmpVec.copy(ball.position).sub(other.position);
        const d = tmpVec.length();
        const minDist = ball.scale + other.scale;
        if (d < minDist && d > 0.001) {
          const overlap = minDist - d;
          tmpVec.normalize();
          const push = overlap * 0.5 * 60 * delta;
          ball.velocity.addScaledVector(tmpVec, push);
          other.velocity.addScaledVector(tmpVec, -push);
        }
      }

      // 4. Linear damping
      ball.velocity.multiplyScalar(1 - 0.75 * delta);

      // 5. Integrate position
      ball.position.addScaledVector(ball.velocity, delta);

      // 6. Angular velocity + rotation
      ball.rotation.x += ball.angularVel.x * delta * (1 - 0.15 * delta);
      ball.rotation.y += ball.angularVel.y * delta * (1 - 0.15 * delta);
      ball.rotation.z += ball.angularVel.z * delta * (1 - 0.15 * delta);

      // 7. Update mesh
      mesh.position.copy(ball.position);
      mesh.rotation.copy(ball.rotation);
    }
  });

  return (
    <>
      {ballStates.current.map((ball, i) => (
        <mesh
          key={i}
          ref={(el) => { meshRefs.current[i] = el; }}
          scale={ball.scale}
          geometry={sphereGeometry}
          material={materials[ball.materialIndex]}
          position={ball.position}
          rotation={ball.rotation}
          onPointerDown={(e) => {
            e.stopPropagation();
            const ball = ballStates.current[i];
            // Give it a strong random push, mostly away and up
            ball.velocity.x += (Math.random() - 0.5) * 15;
            ball.velocity.y += 10 + Math.random() * 10;
            ball.velocity.z -= 10 + Math.random() * 10;
            // Add some spin
            ball.angularVel.set(
              (Math.random() - 0.5) * 10,
              (Math.random() - 0.5) * 10,
              (Math.random() - 0.5) * 10
            );
          }}
        />
      ))}
    </>
  );
}

export function TechStack({ isActive }: { isActive: boolean }) {
  const materials = useMemo(() => {
    return softwareTools.map((tool) => {
      const tex = getPaddedTexture(`/Logos/${tool.file}`);
      return new THREE.MeshPhysicalMaterial({
        map: tex,
        color: "#ffffff",
        roughness: 0.15,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
      });
    });
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={isActive ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 20], fov: 32.5, near: 1, far: 100 }}
      onCreated={(state) => {
        state.gl.toneMappingExposure = 1.35;
      }}
      className="!absolute inset-0"
    >
      <ambientLight intensity={1.1} />
      <spotLight position={[20, 20, 25]} penumbra={1} angle={0.2} color="#fff4ec" intensity={2} />
      <directionalLight position={[0, 5, -4]} intensity={2} color="#D1B5A3" />
      <directionalLight position={[0, -5, 4]} intensity={0.8} color="#E36858" />
      <PhysicsBalls materials={materials} isActive={isActive} />
    </Canvas>
  );
}
