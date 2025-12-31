"use client";

import {
  ForwardedRef,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef
} from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const torsoCurve = [
  new THREE.Vector3(9, 22, 12),
  new THREE.Vector3(4, 16, -4),
  new THREE.Vector3(-6, 10, -18),
  new THREE.Vector3(-14, 18, -32),
  new THREE.Vector3(-26, 14, -40)
];

const swingCurve = new THREE.CatmullRomCurve3(torsoCurve, false, "catmullrom", 0.42);

const webAnchor = new THREE.Vector3(-18, 26, -34);

const createSuitTexture = (resolution = 2048) => {
  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    throw new Error("Failed to acquire 2D context for suit texture.");
  }

  const gradient = ctx.createRadialGradient(
    resolution * 0.4,
    resolution * 0.3,
    resolution * 0.05,
    resolution * 0.5,
    resolution * 0.5,
    resolution * 0.65
  );
  gradient.addColorStop(0, "#1a0018");
  gradient.addColorStop(0.35, "#260019");
  gradient.addColorStop(1, "#050009");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, resolution, resolution);

  ctx.strokeStyle = "rgba(255,255,255,0.08)";
  ctx.lineWidth = resolution * 0.004;

  const spacing = resolution / 22;
  for (let y = 0; y < resolution; y += spacing) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(resolution, y + spacing * 0.12);
    ctx.stroke();
  }

  for (let x = 0; x < resolution; x += spacing * 0.8) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + spacing * 0.25, resolution);
    ctx.stroke();
  }

  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(255, 38, 73, 0.12)";
  ctx.lineWidth = resolution * 0.01;
  for (let ring = 0; ring < 6; ring++) {
    ctx.beginPath();
    const radius = resolution * (0.22 + ring * 0.1);
    ctx.ellipse(resolution * 0.52, resolution * 0.45, radius, radius * 0.7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 16;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1.5, 1.5);
  texture.needsUpdate = true;

  return texture;
};

const createSuitNormal = (resolution = 1024) => {
  const canvas = document.createElement("canvas");
  canvas.width = resolution;
  canvas.height = resolution;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to acquire 2D context for normal texture.");
  }

  const pitch = Math.PI * 2 * 12;
  const imageData = ctx.createImageData(resolution, resolution);
  const { data } = imageData;

  for (let y = 0; y < resolution; y += 1) {
    for (let x = 0; x < resolution; x += 1) {
      const idx = (y * resolution + x) * 4;
      const n = Math.sin((x / resolution) * pitch) * Math.cos((y / resolution) * pitch);
      const nx = 0.5 + n * 0.15;
      const ny = 0.5 + Math.sin((y / resolution) * pitch * 0.5) * 0.12;
      data[idx] = nx * 255;
      data[idx + 1] = ny * 255;
      data[idx + 2] = 255;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  texture.anisotropy = 16;
  return texture;
};

type SpiderHeroProps = {
  scale?: number;
};

const SpiderHero = forwardRef(function SpiderHero(
  { scale = 0.65 }: SpiderHeroProps,
  ref: ForwardedRef<THREE.Group>
) {
  const groupRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const armLRef = useRef<THREE.Group>(null);
  const armRRef = useRef<THREE.Group>(null);
  const legLRef = useRef<THREE.Group>(null);
  const legRRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Mesh>(null);
  const webRef = useRef<THREE.Mesh>(null);

  useImperativeHandle(ref, () => groupRef.current as THREE.Group, []);

  const suitTexture = useMemo(() => (typeof window !== "undefined" ? createSuitTexture() : undefined), []);
  const suitNormal = useMemo(() => (typeof window !== "undefined" ? createSuitNormal() : undefined), []);

  const suitMaterial = useMemo(() => {
    if (!suitTexture || !suitNormal) {
      return new THREE.MeshStandardMaterial({ color: "#1b0b1f" });
    }
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1b0b28").convertSRGBToLinear(),
      metalness: 0.25,
      roughness: 0.28,
      clearcoat: 0.45,
      clearcoatRoughness: 0.2,
      transmission: 0.04,
      emissive: new THREE.Color("#090a1f"),
      emissiveIntensity: 0.65,
      map: suitTexture,
      normalMap: suitNormal,
      normalScale: new THREE.Vector2(0.6, 0.6),
      sheen: 1,
      sheenColor: new THREE.Color("#ff335d").convertSRGBToLinear(),
      sheenRoughness: 0.6
    });
    return mat;
  }, [suitNormal, suitTexture]);

  const accentMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#0c153a"),
        metalness: 0.35,
        roughness: 0.2,
        emissive: new THREE.Color("#1937ff"),
        emissiveIntensity: 0.85
      }),
    []
  );

  const eyeMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f2fbff",
        emissive: new THREE.Color("#9ad8ff"),
        emissiveIntensity: 2.2,
        roughness: 0.15,
        metalness: 0.1,
        transparent: true
      }),
    []
  );

  const clock = useRef({
    elapsed: 0,
    swingPhase: 0,
    legIntensity: 0
  });

  useEffect(() => {
    const initialPoint = swingCurve.getPointAt(0.05);
    if (groupRef.current) {
      groupRef.current.position.copy(initialPoint);
    }
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || !torsoRef.current) {
      return;
    }

    clock.current.elapsed += delta;
    const duration = 6.1;
    const swingSpeed = 1 / duration;
    clock.current.swingPhase = (clock.current.swingPhase + delta * swingSpeed) % 1;

    const t = clock.current.swingPhase;
    const point = swingCurve.getPointAt(t);
    const forwardPoint = swingCurve.getPointAt((t + 0.02) % 1);

    groupRef.current.position.lerp(point, 0.9);
    groupRef.current.lookAt(forwardPoint);
    groupRef.current.rotateX(Math.PI * -0.12);
    groupRef.current.rotateZ(Math.sin(clock.current.elapsed * 0.5) * 0.02);

    const breath = Math.sin(clock.current.elapsed * 2.3) * 0.04 + 0.05;
    torsoRef.current.scale.y = 1 + breath;
    torsoRef.current.rotation.x = -0.38 + Math.sin(clock.current.elapsed * 1.2) * 0.12;
    torsoRef.current.rotation.z = Math.sin(clock.current.elapsed * 2.1) * 0.05;

    const swingAmplitude = 1.35;
    const legSwing = Math.sin(clock.current.elapsed * 4.5) * swingAmplitude;
    const armSwing = Math.cos(clock.current.elapsed * 4.2) * swingAmplitude * 1.2;

    if (armLRef.current && armRRef.current) {
      armLRef.current.rotation.x = THREE.MathUtils.degToRad(-62 + armSwing * 15);
      armLRef.current.rotation.z = THREE.MathUtils.degToRad(-28 + Math.sin(clock.current.elapsed * 2.4) * 6);
      armRRef.current.rotation.x = THREE.MathUtils.degToRad(-120 + armSwing * 18);
      armRRef.current.rotation.z = THREE.MathUtils.degToRad(12 + Math.cos(clock.current.elapsed * 3.1) * 4);
    }

    if (legLRef.current && legRRef.current) {
      legLRef.current.rotation.x = THREE.MathUtils.degToRad(48 + legSwing * 12);
      legRRef.current.rotation.x = THREE.MathUtils.degToRad(-28 + legSwing * 14);
      legLRef.current.rotation.z = THREE.MathUtils.degToRad(-4 + Math.cos(clock.current.elapsed * 5.1) * 2);
      legRRef.current.rotation.z = THREE.MathUtils.degToRad(6 + Math.sin(clock.current.elapsed * 5.5) * 2);
    }

    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.degToRad(-15 + Math.sin(clock.current.elapsed * 1.8) * 5);
      headRef.current.rotation.y = THREE.MathUtils.degToRad(Math.cos(clock.current.elapsed * 1.5) * 8);
    }

    if (webRef.current) {
      const heroPos = new THREE.Vector3().copy(groupRef.current.getWorldPosition(new THREE.Vector3()));
      const dir = new THREE.Vector3().subVectors(webAnchor, heroPos);
      const length = dir.length();
      const midPoint = heroPos.clone().addScaledVector(dir, 0.5);
      const targetQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        dir.clone().normalize()
      );
      webRef.current.position.copy(midPoint);
      webRef.current.scale.set(0.16, length, 0.16);
      webRef.current.quaternion.copy(targetQuat);
    }
  });

  const torsoGeometry = useMemo(() => new THREE.CapsuleGeometry(0.5, 1.6, 24, 48), []);
  const shoulderGeometry = useMemo(() => new THREE.SphereGeometry(0.28, 18, 16), []);
  const armGeometry = useMemo(() => new THREE.CapsuleGeometry(0.18, 1.4, 12, 24), []);
  const forearmGeometry = useMemo(() => new THREE.CapsuleGeometry(0.16, 1.1, 12, 24), []);
  const handGeometry = useMemo(() => new THREE.SphereGeometry(0.2, 16, 14), []);
  const headGeometry = useMemo(() => new THREE.SphereGeometry(0.42, 32, 28), []);
  const legGeometry = useMemo(() => new THREE.CapsuleGeometry(0.24, 1.8, 16, 24), []);
  const calfGeometry = useMemo(() => new THREE.CapsuleGeometry(0.2, 1.4, 14, 22), []);
  const bootGeometry = useMemo(() => new THREE.CapsuleGeometry(0.26, 0.8, 16, 24), []);
  const eyePlaneGeometry = useMemo(() => new THREE.PlaneGeometry(0.48, 0.28), []);
  const eyeHighlightGeometry = useMemo(() => new THREE.PlaneGeometry(0.18, 0.1), []);

  return (
    <group ref={groupRef} scale={scale} position={[0, 12, 0]} castShadow>
      <group ref={torsoRef}>
        <mesh geometry={torsoGeometry} material={suitMaterial} castShadow receiveShadow />
        <mesh geometry={shoulderGeometry} material={accentMaterial} position={[0.62, 0.62, 0]} castShadow />
        <mesh geometry={shoulderGeometry} material={accentMaterial} position={[-0.62, 0.62, 0]} castShadow />
        <mesh ref={headRef} geometry={headGeometry} material={suitMaterial} position={[0, 1.35, 0.15]} castShadow>
          <mesh geometry={eyePlaneGeometry} material={eyeMaterial} position={[0.22, 0.02, 0.35]}>
            <mesh rotation={[0, 0, 0]} position={[0.08, 0.04, 0]} geometry={eyeHighlightGeometry}>
              <meshBasicMaterial color="#73d2ff" />
            </mesh>
          </mesh>
          <mesh geometry={eyePlaneGeometry} material={eyeMaterial} position={[-0.22, 0.02, 0.35]}>
            <mesh rotation={[0, 0, 0]} position={[-0.08, 0.04, 0]} geometry={eyeHighlightGeometry}>
              <meshBasicMaterial color="#73d2ff" />
            </mesh>
          </mesh>
        </mesh>
        <group ref={armLRef} position={[0.74, 0.52, 0]}>
          <mesh geometry={armGeometry} material={suitMaterial} rotation={[Math.PI / 2.4, 0, Math.PI / 12]} castShadow />
          <mesh geometry={forearmGeometry} material={accentMaterial} position={[0, -1, 0.18]} castShadow />
          <mesh geometry={handGeometry} material={accentMaterial} position={[0, -1.6, 0.24]} castShadow />
        </group>
        <group ref={armRRef} position={[-0.74, 0.52, 0]}>
          <mesh geometry={armGeometry} material={suitMaterial} rotation={[Math.PI / 1.9, 0, -Math.PI / 8]} castShadow />
          <mesh geometry={forearmGeometry} material={accentMaterial} position={[0, -1.05, 0.18]} castShadow />
          <mesh geometry={handGeometry} material={accentMaterial} position={[0, -1.65, 0.25]} castShadow />
        </group>
        <group ref={legLRef} position={[0.32, -1.2, 0.05]}>
          <mesh geometry={legGeometry} material={suitMaterial} rotation={[Math.PI / 16, 0, -Math.PI / 18]} castShadow />
          <mesh geometry={calfGeometry} material={accentMaterial} position={[0, -1.1, 0.2]} castShadow />
          <mesh geometry={bootGeometry} material={accentMaterial} position={[0, -1.9, 0.36]} castShadow />
        </group>
        <group ref={legRRef} position={[-0.32, -1.2, 0.05]}>
          <mesh geometry={legGeometry} material={suitMaterial} rotation={[-Math.PI / 16, 0, Math.PI / 18]} castShadow />
          <mesh geometry={calfGeometry} material={accentMaterial} position={[0, -1.05, 0.2]} castShadow />
          <mesh geometry={bootGeometry} material={accentMaterial} position={[0, -1.95, 0.32]} castShadow />
        </group>
      </group>
      <mesh ref={webRef} material={accentMaterial} position={[0, -2, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 1, 12, 1, true]} />
      </mesh>

      <pointLight
        position={[0, 1.4, 0.2]}
        intensity={2.4}
        distance={12}
        decay={1.4}
        color={new THREE.Color("#ff245d")}
      />
      <pointLight position={[0, 0.4, -0.8]} intensity={1.2} distance={8} decay={1.8} color="#4bb7ff" />
    </group>
  );
});

export default SpiderHero;
