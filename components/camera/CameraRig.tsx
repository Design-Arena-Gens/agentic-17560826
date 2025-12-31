"use client";

import { MutableRefObject, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

type CameraRigProps = {
  target: MutableRefObject<THREE.Group | null>;
};

const lookVector = new THREE.Vector3();
const desiredPosition = new THREE.Vector3();
const swingOffset = new THREE.Vector3();

const CameraRig = ({ target }: CameraRigProps) => {
  const { camera, scene } = useThree();
  const focusRef = useRef(new THREE.Vector3());

  useFrame(({ clock }, delta) => {
    const hero = target.current;
    if (!hero) {
      return;
    }

    const heroWorld = hero.getWorldPosition(lookVector);
    const cinematicOrbit = Math.sin(clock.elapsedTime * 0.28) * 6.5;
    const heightOrbit = Math.cos(clock.elapsedTime * 0.34) * 2.8;

    swingOffset.set(7 + cinematicOrbit, 1.6 + heightOrbit, 10.5);
    swingOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.sin(clock.elapsedTime * 0.18) * 0.8);

    desiredPosition.copy(heroWorld).add(swingOffset);

    camera.position.lerp(desiredPosition, 1 - Math.exp(-delta * 5.6));

    focusRef.current.lerp(heroWorld, 1 - Math.exp(-delta * 6.4));
    camera.lookAt(focusRef.current);

    const fog = scene.fog as THREE.Fog | undefined;
    if (fog) {
      fog.color.lerpColors(
        new THREE.Color("#040212"),
        new THREE.Color("#090b29"),
        0.5 + Math.sin(clock.elapsedTime * 0.2) * 0.15
      );
    }

    (camera as THREE.PerspectiveCamera).fov = THREE.MathUtils.lerp(
      (camera as THREE.PerspectiveCamera).fov,
      38 + Math.sin(clock.elapsedTime * 0.45) * 3.5,
      1 - Math.exp(-delta * 2)
    );
    camera.updateProjectionMatrix();

    (camera as THREE.PerspectiveCamera).updateMatrixWorld();
  });

  return null;
};

export default CameraRig;
