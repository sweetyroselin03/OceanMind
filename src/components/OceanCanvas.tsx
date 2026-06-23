"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useMemo, useState, useEffect } from "react";
import * as THREE from "three";
import { useTheme } from "next-themes";

// 1. Subtle Bubble Particles
function Bubbles({ count = 35 }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      const x = THREE.MathUtils.randFloatSpread(viewport.width * 1.5);
      const y = THREE.MathUtils.randFloatSpread(viewport.height * 2.0) - viewport.height;
      const z = THREE.MathUtils.randFloatSpread(8) - 4;
      const speed = THREE.MathUtils.randFloat(0.3, 1.0);
      const size = THREE.MathUtils.randFloat(0.03, 0.08);
      const wobble = THREE.MathUtils.randFloat(0.2, 0.8);
      temp.push({ x, y, z, speed, size, wobble });
    }
    return temp;
  }, [count, viewport]);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();

    particles.forEach((p, idx) => {
      p.y += p.speed * 0.015;
      p.x += Math.sin(time * p.wobble + idx) * 0.003;

      if (p.y > viewport.height * 1.2) {
        p.y = -viewport.height * 1.2;
        p.x = THREE.MathUtils.randFloatSpread(viewport.width * 1.5);
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx, dummy.matrix);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[null as any, null as any, count]}>
      <sphereGeometry args={[1, 6, 6]} />
      <meshBasicMaterial
        color="#00FFD1"
        transparent
        opacity={0.3}
        blending={THREE.AdditiveBlending}
      />
    </instancedMesh>
  );
}

// 2. Elegant Swimming Whale Cruise
function Whale() {
  const whaleRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!whaleRef.current) return;
    const time = state.clock.getElapsedTime();

    // Cruise cycle
    whaleRef.current.position.x = Math.sin(time * 0.08) * 16;
    whaleRef.current.position.z = Math.cos(time * 0.08) * 10 - 12;
    whaleRef.current.position.y = Math.sin(time * 0.16) * 1.5 - 1.0;

    whaleRef.current.rotation.y = -time * 0.08 + Math.PI / 2;
    whaleRef.current.rotation.z = Math.sin(time * 1.2) * 0.03;
  });

  return (
    <group ref={whaleRef} scale={[2.0, 1.0, 5.0]}>
      <mesh>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#00D4FF"
          roughness={0.7}
          metalness={0.2}
          emissive="#001B44"
          emissiveIntensity={0.2}
        />
      </mesh>
    </group>
  );
}

// 3. Ambient Volumetric Light Shafts
function LightRays() {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime();
    meshRef.current.rotation.y = time * 0.02;
  });

  return (
    <mesh ref={meshRef} position={[0, 8, -6]} rotation={[0.4, 0, 0.2]}>
      <cylinderGeometry args={[0.2, 6, 20, 12, 1, true]} />
      <meshBasicMaterial
        color="#00FFD1"
        transparent
        opacity={0.08}
        blending={THREE.AdditiveBlending}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

// 4. Smooth Interactive Mouse Cam Rig
function CameraRig() {
  const { camera } = useThree();
  useFrame((state) => {
    const { x, y } = state.pointer;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, x * 1.2, 0.03);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, y * 0.8, 0.03);
    camera.lookAt(0, 0, -4);
  });
  return null;
}

export default function OceanCanvas() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted && theme === "light";

  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 55 }}
        style={{ width: "100%", height: "100%" }}
        gl={{ antialias: false, alpha: true }}
      >
        <ambientLight intensity={isLight ? 0.9 : 0.3} />
        <directionalLight 
          position={[0, 8, 4]} 
          intensity={isLight ? 2.0 : 1.2} 
          color={isLight ? "#0284c7" : "#00d4ff"} 
        />
        <pointLight 
          position={[4, -4, -1]} 
          intensity={isLight ? 0.8 : 0.4} 
          color={isLight ? "#06b6d4" : "#00ffd1"} 
        />

        <LightRays />
        <Bubbles count={35} />
        <Whale />
        <CameraRig />
      </Canvas>
    </div>
  );
}
