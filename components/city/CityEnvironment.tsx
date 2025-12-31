"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Billboard, GradientTexture, Html } from "@react-three/drei";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";

type BuildingSpec = {
  position: [number, number, number];
  scale: [number, number, number];
  rotation: number;
  emissive: string;
};

const buildCityLayout = (): BuildingSpec[] => {
  const specs: BuildingSpec[] = [];
  const rings = 4;
  const ringRadius = [14, 24, 36, 50];
  const heights = [14, 22, 32, 44, 60];

  for (let ring = 0; ring < rings; ring += 1) {
    const count = 10 + ring * 4;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2 + ring * 0.13;
      const radius = ringRadius[ring] + THREE.MathUtils.randFloatSpread(3);
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const height = heights[Math.floor(Math.random() * heights.length)] + ring * 4;

      specs.push({
        position: [x, height / 2 - 3, z],
        scale: [THREE.MathUtils.randFloat(2.8, 6.5), height, THREE.MathUtils.randFloat(2.6, 5.5)],
        rotation: THREE.MathUtils.degToRad(Math.random() * 12),
        emissive: Math.random() > 0.5 ? "#1c9bff" : "#ff2a63"
      });
    }
  }

  return specs;
};

const holoBillboardData = [
  {
    position: [6, 6.2, -10],
    rotation: [0, Math.PI / 3, 0],
    text: "NEO • DAILY"
  },
  {
    position: [-12, 9.5, -8],
    rotation: [0, -Math.PI / 2.4, 0],
    text: "STARK FINTECH"
  },
  {
    position: [18, 13, 6],
    rotation: [0, Math.PI / 4, 0],
    text: "OSC • STREAM"
  }
];

const CityEnvironment = () => {
  const buildingsRef = useRef<THREE.InstancedMesh>(null);
  const specs = useMemo(() => buildCityLayout(), []);

  useEffect(() => {
    RectAreaLightUniformsLib.init();
  }, []);

  useEffect(() => {
    if (!buildingsRef.current) {
      return;
    }
    const tempMatrix = new THREE.Matrix4();
    const tempQuaternion = new THREE.Quaternion();
    const tempPosition = new THREE.Vector3();
    const tempScale = new THREE.Vector3();

    specs.forEach((spec, index) => {
      tempPosition.set(...spec.position);
      tempQuaternion.setFromEuler(new THREE.Euler(0, spec.rotation, 0));
      tempScale.set(...spec.scale);
      tempMatrix.compose(tempPosition, tempQuaternion, tempScale);
      buildingsRef.current?.setMatrixAt(index, tempMatrix);
      const color = new THREE.Color(spec.emissive).convertSRGBToLinear();
      buildingsRef.current?.setColorAt(index, color);
    });
    buildingsRef.current.instanceMatrix.needsUpdate = true;
    if (buildingsRef.current.instanceColor) {
      buildingsRef.current.instanceColor.needsUpdate = true;
    }
  }, [specs]);

  useFrame(({ clock }) => {
    if (!buildingsRef.current) {
      return;
    }
    const wave = Math.sin(clock.elapsedTime * 0.75) * 0.05 + 0.08;
    const tempColor = new THREE.Color();
    for (let id = 0; id < specs.length; id += 1) {
      buildingsRef.current.getColorAt(id, tempColor);
      tempColor.offsetHSL(0, 0, wave * 0.02);
      buildingsRef.current.setColorAt(id, tempColor);
    }
    buildingsRef.current.instanceColor!.needsUpdate = true;
  });

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} receiveShadow>
        <planeGeometry args={[220, 220, 1, 1]} />
        <meshStandardMaterial color="#050510" roughness={0.95} metalness={0.12} />
      </mesh>
      <instancedMesh ref={buildingsRef} args={[undefined, undefined, specs.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#05060f"
          metalness={0.65}
          roughness={0.22}
          emissiveIntensity={1.6}
          emissive="#0f1020"
        />
      </instancedMesh>

      {specs.slice(0, 12).map((spec, index) => (
        <RectBillboard key={`billboard-${index}`} spec={spec} />
      ))}

      {holoBillboardData.map((entry, index) => (
        <Billboard key={`holo-${index}`} position={entry.position as [number, number, number]}>
          <mesh rotation={entry.rotation as [number, number, number]}>
            <planeGeometry args={[4.5, 2.3]} />
            <meshStandardMaterial
              transparent
              color="#1524ff"
              opacity={0.65}
              emissive="#4a9bff"
              emissiveIntensity={1.8}
            />
            <Html center distanceFactor={8}>
              <div
                style={{
                  padding: "0.35rem 0.65rem",
                  borderRadius: "999px",
                  background: "rgba(12,16,40,0.68)",
                  border: "1px solid rgba(74,155,255,0.35)",
                  fontSize: "0.6rem",
                  letterSpacing: "0.3em",
                  color: "#9fcfff"
                }}
              >
                {entry.text}
              </div>
            </Html>
          </mesh>
        </Billboard>
      ))}

      <mesh position={[0, 12, -48]} castShadow>
        <coneGeometry args={[18, 28, 32, 6, true]} />
        <meshStandardMaterial
          color="#0c133a"
          emissive="#1824a8"
          emissiveIntensity={0.55}
          transparent
          opacity={0.65}
        />
      </mesh>

      <mesh position={[42, 34, -32]} rotation={[0, Math.PI / 6, 0]}>
        <circleGeometry args={[6, 64]} />
        <meshBasicMaterial color="#f7fafc" />
      </mesh>

      <rectAreaLight
        position={[12, 8, 0]}
        width={16}
        height={8}
        intensity={25}
        color="#ff3366"
        rotation={[0, Math.PI / 4, 0]}
      />
      <rectAreaLight
        position={[-10, 14, -12]}
        width={20}
        height={12}
        intensity={18}
        color="#1f8aff"
        rotation={[0, -Math.PI / 3, 0]}
      />
      <spotLight
        position={[0, 32, 12]}
        angle={0.4}
        penumbra={0.75}
        intensity={2.3}
        color="#f5f9ff"
        castShadow
      />
    </group>
  );
};

const RectBillboard = ({ spec }: { spec: BuildingSpec }) => {
  const { position, scale } = spec;
  const height = scale[1];
  return (
    <mesh position={[position[0], height + 2, position[2]]}>
      <planeGeometry args={[THREE.MathUtils.randFloat(4, 8), THREE.MathUtils.randFloat(2.4, 4.8)]} />
      <meshStandardMaterial emissive={spec.emissive} emissiveIntensity={1.5} toneMapped={false}>
        <GradientTexture
          stops={[0, 0.6, 1]}
          colors={[spec.emissive, "#ffffff", "#161616"]}
          size={512}
          rotation={Math.random() * Math.PI}
        />
      </meshStandardMaterial>
    </mesh>
  );
};

export default CityEnvironment;
