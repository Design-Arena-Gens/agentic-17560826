"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const NeonParticles = () => {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors, sizes } = useMemo(() => {
    const count = 2200;
    const positionsArray = new Float32Array(count * 3);
    const colorsArray = new Float32Array(count * 3);
    const sizesArray = new Float32Array(count);
    const colorAlternatives = [new THREE.Color("#ff2a63"), new THREE.Color("#2aaaff"), new THREE.Color("#ffd356")];

    for (let i = 0; i < count; i += 1) {
      const radius = THREE.MathUtils.randFloat(8, 60);
      const angle = Math.random() * Math.PI * 2;
      const height = THREE.MathUtils.randFloat(-6, 28);
      positionsArray[i * 3] = Math.cos(angle) * radius;
      positionsArray[i * 3 + 1] = height;
      positionsArray[i * 3 + 2] = Math.sin(angle) * radius;

      const color = colorAlternatives[i % colorAlternatives.length];
      colorsArray[i * 3] = color.r;
      colorsArray[i * 3 + 1] = color.g;
      colorsArray[i * 3 + 2] = color.b;

      sizesArray[i] = THREE.MathUtils.randFloat(0.4, 1.8);
    }

    return {
      positions: positionsArray,
      colors: colorsArray,
      sizes: sizesArray
    };
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: 42.0 }
    }),
    []
  );

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    const elapsed = clock.elapsedTime;
    pointsRef.current.rotation.y = elapsed * 0.045;
    uniforms.uTime.value = elapsed;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={positions} count={positions.length / 3} itemSize={3} />
        <bufferAttribute attach="attributes-color" array={colors} count={colors.length / 3} itemSize={3} />
        <bufferAttribute attach="attributes-size" array={sizes} count={sizes.length} itemSize={1} />
      </bufferGeometry>
      <shaderMaterial
        depthWrite={false}
        transparent
        vertexColors
        uniforms={uniforms}
        blending={THREE.AdditiveBlending}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </points>
  );
};

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  attribute float size;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = color;

    vec3 transformed = position;
    float pulse = sin(uTime * 2.0 + position.x * 0.5 + position.z * 0.35) * 0.4;
    transformed.y += pulse;

    vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0);
    gl_PointSize = uSize * size * (1.0 / -mvPosition.z);
    vAlpha = smoothstep(0.0, 1.0, pulse + 0.6);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float distanceToCenter = length(gl_PointCoord - vec2(0.5));
    float falloff = smoothstep(0.5, 0.0, distanceToCenter);
    vec3 outColor = mix(vec3(0.05, 0.08, 0.2), vColor, falloff);
    gl_FragColor = vec4(outColor, vAlpha * falloff);
  }
`;

export default NeonParticles;
