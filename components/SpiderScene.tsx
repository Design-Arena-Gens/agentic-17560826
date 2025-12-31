"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, ContactShadows, SoftShadows, Stars, StatsGl } from "@react-three/drei";
import { EffectComposer, DepthOfField, Bloom, Vignette, ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import SpiderHero from "./SpiderHero";
import CityEnvironment from "./city/CityEnvironment";
import CameraRig from "./camera/CameraRig";
import NeonParticles from "./fx/NeonParticles";

const SpiderScene = () => {
  const heroRef = useRef<THREE.Group>(null);
  const chromaticOffset = useMemo(() => new THREE.Vector2(0.0018, 0.0012), []);

  return (
    <Canvas
      shadows
      dpr={[1.3, 2]}
      gl={{ powerPreference: "high-performance", antialias: true }}
      camera={{ position: [6, 4, 12], fov: 40, near: 0.1, far: 220 }}
    >
      <color attach="background" args={["#040210"]} />
      <fog attach="fog" args={["#040210", 35, 180]} />

      <Suspense fallback={null}>
        <SoftShadows size={42} samples={18} focus={0.85} />
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[20, 45, -15]}
          intensity={2.8}
          castShadow
          color={new THREE.Color("#4d82ff")}
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />
        <spotLight
          position={[-18, 32, 10]}
          intensity={1.8}
          angle={0.45}
          penumbra={0.78}
          color={new THREE.Color("#ff2d55")}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        <CityEnvironment />
        <NeonParticles />
        <SpiderHero ref={heroRef} />
        <ContactShadows
          position={[0, -2.4, 0]}
          opacity={0.65}
          width={85}
          height={85}
          blur={2.5}
          far={25}
        />
        <Environment preset="night" />
        <Stars radius={120} depth={80} count={4500} factor={2} fade />
        <CameraRig target={heroRef} />
        <EffectComposer multisampling={4}>
          <DepthOfField focusDistance={0.02} focalLength={0.06} bokehScale={6.5} />
          <Bloom
            blendFunction={BlendFunction.SCREEN}
            intensity={1.6}
            luminanceThreshold={0.3}
            luminanceSmoothing={0.45}
          />
          <ChromaticAberration offset={chromaticOffset} radialModulation={false} modulationOffset={0} />
          <Vignette eskil={false} offset={0.35} darkness={0.8} />
        </EffectComposer>
      </Suspense>
      <StatsGl className="stats-panel" />
    </Canvas>
  );
};

export default SpiderScene;
