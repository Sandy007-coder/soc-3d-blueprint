import { ComponentRef, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export type CameraPreset = 'default' | 'top' | 'front';

interface CameraRigProps {
  targetPosition: [number, number, number];
  targetLookAt: [number, number, number];
  presetTrigger: { preset: CameraPreset; seq: number };
  focusPoint: [number, number, number] | null;
}

export function CameraRig({
  targetPosition,
  targetLookAt,
  presetTrigger,
  focusPoint,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);
  const { camera } = useThree();
  const animatingRef = useRef(false);
  const desiredPosRef = useRef(new THREE.Vector3(...targetPosition));
  const desiredTargetRef = useRef(new THREE.Vector3(...targetLookAt));

  useEffect(() => {
    const [tx, ty, tz] = targetLookAt;
    const [px, py, pz] = targetPosition;

    if (presetTrigger.preset === 'top') {
      desiredPosRef.current.set(tx, ty + 28, tz + 0.01);
      desiredTargetRef.current.set(tx, ty, tz);
    } else if (presetTrigger.preset === 'front') {
      desiredPosRef.current.set(tx, ty + 8, tz + 26);
      desiredTargetRef.current.set(tx, ty, tz);
    } else {
      desiredPosRef.current.set(px, py, pz);
      desiredTargetRef.current.set(tx, ty, tz);
    }
    animatingRef.current = true;
  }, [targetPosition, targetLookAt, presetTrigger]);

  useEffect(() => {
    if (!focusPoint) return;
    const [fx, fy, fz] = focusPoint;
    desiredTargetRef.current.set(fx, fy, fz);
    desiredPosRef.current.set(fx + 6.5, fy + 6.5, fz + 9.0);
    animatingRef.current = true;
  }, [focusPoint]);

  useFrame((_, delta) => {
    if (!animatingRef.current || !controlsRef.current) return;
    const alpha = Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPosRef.current, alpha);
    controlsRef.current.target.lerp(desiredTargetRef.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPosRef.current) < 0.06 &&
      controlsRef.current.target.distanceTo(desiredTargetRef.current) < 0.06
    ) {
      camera.position.copy(desiredPosRef.current);
      controlsRef.current.target.copy(desiredTargetRef.current);
      controlsRef.current.update();
      animatingRef.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={5}
      maxDistance={52}
      maxPolarAngle={Math.PI / 2 - 0.04}
      onStart={() => {
        animatingRef.current = false;
      }}
    />
  );
}
