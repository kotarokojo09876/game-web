import * as THREE from 'three';
import type { VehicleSpec } from '@edu-racing/shared';

export interface VehicleVisualRig {
  root: THREE.Group;
  frontWheels: [THREE.Group, THREE.Group];
  rearWheels: [THREE.Mesh, THREE.Mesh];
  nitroFlames: [THREE.Mesh, THREE.Mesh];
  brakeGlow: THREE.MeshBasicMaterial;
}

export function buildVehicleMesh(spec: VehicleSpec, castShadow = true): VehicleVisualRig {
  const root = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.primaryColor),
    metalness: 0.45,
    roughness: 0.28
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.accentColor),
    metalness: 0.35,
    roughness: 0.3,
    emissive: new THREE.Color(spec.accentColor),
    emissiveIntensity: 0.18
  });

  const cabinMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    metalness: 0.75,
    roughness: 0.15
  });

  // Main chassis
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.56, 4.35), bodyMat);
  chassis.position.y = 0.55;
  chassis.castShadow = castShadow;
  chassis.receiveShadow = castShadow;
  root.add(chassis);

  // Aerodynamic nose
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.34, 0.9), accentMat);
  nose.position.set(0, 0.44, 2.35);
  nose.castShadow = castShadow;
  root.add(nose);

  // Racing stripe
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.58, 4.4), accentMat);
  stripe.position.set(0, 0.56, 0);
  root.add(stripe);

  // Cockpit canopy
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 2.0), cabinMat);
  cabin.position.set(0, 0.98, -0.15);
  cabin.castShadow = castShadow;
  root.add(cabin);

  // Rear wing / spoiler
  const wing = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 0.45), accentMat);
  wing.position.set(0, 1.15, -1.95);
  wing.castShadow = castShadow;
  root.add(wing);

  for (const xSide of [-0.72, 0.72]) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.25), cabinMat);
    strut.position.set(xSide, 0.96, -1.95);
    root.add(strut);
  }

  // Headlights
  const headMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (const xSide of [-0.65, 0.65]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.08), headMat);
    hl.position.set(xSide, 0.56, 2.78);
    root.add(hl);
  }

  // Taillights (brighten on brake)
  const brakeGlow = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.14, 0.08), brakeGlow);
  tailBar.position.set(0, 0.62, -2.19);
  root.add(tailBar);

  // Nitro exhaust flames (hidden unless boosting)
  const flameGeo = new THREE.ConeGeometry(0.2, 1.1, 8);
  flameGeo.rotateX(-Math.PI / 2);
  const flameMat = new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.9 });
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.45, 0.42, -2.65);
  flameL.visible = false;
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.45, 0.42, -2.65);
  flameR.visible = false;
  root.add(flameL, flameR);

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.34, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.36, 10);
  rimGeo.rotateZ(Math.PI / 2);

  const makeWheelMesh = () => {
    const tire = new THREE.Mesh(wheelGeo, wheelMat);
    tire.castShadow = castShadow;
    const rim = new THREE.Mesh(rimGeo, accentMat);
    tire.add(rim);
    return tire;
  };

  const flPivot = new THREE.Group();
  flPivot.position.set(-1.05, 0.42, 1.38);
  flPivot.add(makeWheelMesh());

  const frPivot = new THREE.Group();
  frPivot.position.set(1.05, 0.42, 1.38);
  frPivot.add(makeWheelMesh());

  const rlWheel = makeWheelMesh();
  rlWheel.position.set(-1.05, 0.42, -1.38);
  const rrWheel = makeWheelMesh();
  rrWheel.position.set(1.05, 0.42, -1.38);

  root.add(flPivot, frPivot, rlWheel, rrWheel);

  return {
    root,
    frontWheels: [flPivot, frPivot],
    rearWheels: [rlWheel, rrWheel],
    nitroFlames: [flameL, flameR],
    brakeGlow
  };
}
