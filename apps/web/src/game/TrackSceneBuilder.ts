import * as THREE from 'three';
import type { TrackLayout } from '@edu-racing/game-engine';
import type { GraphicsQuality, TrackSpec } from '@edu-racing/shared';

export interface BuiltTrackScene {
  group: THREE.Group;
  checkpointRings: THREE.Mesh[];
  dispose: () => void;
}

const BIOME_GROUND_COLORS: Record<string, number> = {
  'tropical-coast': 0x0ea5e9,
  'desert-velocity': 0xd97706,
  'neon-metropolis': 0x090d1a,
  'alpine-rush': 0xe2e8f0,
  'jungle-expedition': 0x065f46,
  'space-circuit': 0x020617
};

export function buildTrackScene(
  spec: TrackSpec,
  layout: TrackLayout,
  quality: GraphicsQuality
): BuiltTrackScene {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // Ground plane
  const groundColor = BIOME_GROUND_COLORS[spec.id] ?? 0x0f172a;
  const groundGeo = new THREE.PlaneGeometry(1800, 1800);
  groundGeo.rotateX(-Math.PI / 2);
  const groundMat = new THREE.MeshStandardMaterial({
    color: groundColor,
    roughness: 0.92,
    metalness: spec.id === 'neon-metropolis' || spec.id === 'space-circuit' ? 0.35 : 0.05
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.position.y = -0.05;
  ground.receiveShadow = quality !== 'low';
  group.add(ground);
  disposables.push(groundGeo, groundMat);

  // Road Ribbon & Curbs
  const wps = layout.waypoints;
  const count = wps.length;
  const roadVerts: number[] = [];
  const roadIndices: number[] = [];
  const curbVerts: number[] = [];
  const curbIndices: number[] = [];

  for (let i = 0; i < count; i++) {
    const wp = wps[i]!;
    const lx = wp.x - wp.nx * layout.roadHalfWidth;
    const lz = wp.z - wp.nz * layout.roadHalfWidth;
    const rx = wp.x + wp.nx * layout.roadHalfWidth;
    const rz = wp.z + wp.nz * layout.roadHalfWidth;
    roadVerts.push(lx, 0.02, lz, rx, 0.02, rz);

    const clx = wp.x - wp.nx * layout.barrierHalfWidth;
    const clz = wp.z - wp.nz * layout.barrierHalfWidth;
    const crx = wp.x + wp.nx * layout.barrierHalfWidth;
    const crz = wp.z + wp.nz * layout.barrierHalfWidth;
    curbVerts.push(clx, 0.0, clz, crx, 0.0, crz);
  }

  for (let i = 0; i < count; i++) {
    const next = (i + 1) % count;
    const a = i * 2;
    const b = i * 2 + 1;
    const c = next * 2;
    const d = next * 2 + 1;
    roadIndices.push(a, c, b, b, c, d);
    curbIndices.push(a, c, b, b, c, d);
  }

  const roadGeo = new THREE.BufferGeometry();
  roadGeo.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
  roadGeo.setIndex(roadIndices);
  roadGeo.computeVertexNormals();
  const roadMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.roadColor),
    roughness: 0.72,
    metalness: 0.1
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.receiveShadow = quality !== 'low';
  group.add(roadMesh);
  disposables.push(roadGeo, roadMat);

  // Track shoulder / barrier strip
  const shoulderGeo = new THREE.BufferGeometry();
  shoulderGeo.setAttribute('position', new THREE.Float32BufferAttribute(curbVerts, 3));
  shoulderGeo.setIndex(curbIndices);
  shoulderGeo.computeVertexNormals();
  const shoulderMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(spec.accentColor),
    roughness: 0.65,
    emissive: new THREE.Color(spec.accentColor),
    emissiveIntensity: spec.id === 'neon-metropolis' || spec.id === 'space-circuit' ? 0.35 : 0.08
  });
  const shoulderMesh = new THREE.Mesh(shoulderGeo, shoulderMat);
  shoulderMesh.position.y = -0.01;
  group.add(shoulderMesh);
  disposables.push(shoulderGeo, shoulderMat);

  // Start / Finish Gantry Arch at waypoint 0
  const startWp = wps[0]!;
  const startGroup = new THREE.Group();
  startGroup.position.set(startWp.x, 0, startWp.z);
  startGroup.rotation.y = Math.atan2(startWp.tx, startWp.tz);

  const pillarGeo = new THREE.BoxGeometry(1.2, 8.5, 1.2);
  const pillarMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.3 });
  const leftPillar = new THREE.Mesh(pillarGeo, pillarMat);
  leftPillar.position.set(-layout.roadHalfWidth - 0.6, 4.25, 0);
  const rightPillar = new THREE.Mesh(pillarGeo, pillarMat);
  rightPillar.position.set(layout.roadHalfWidth + 0.6, 4.25, 0);
  const topBannerGeo = new THREE.BoxGeometry(layout.roadHalfWidth * 2 + 2.4, 2.0, 1.4);
  const topBannerMat = new THREE.MeshStandardMaterial({ color: 0x111827, emissive: 0x2563eb, emissiveIntensity: 0.5 });
  const topBanner = new THREE.Mesh(topBannerGeo, topBannerMat);
  topBanner.position.set(0, 8.2, 0);
  const startLineGeo = new THREE.PlaneGeometry(layout.roadHalfWidth * 2, 2.6);
  startLineGeo.rotateX(-Math.PI / 2);
  const startLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const startLine = new THREE.Mesh(startLineGeo, startLineMat);
  startLine.position.y = 0.05;
  startGroup.add(leftPillar, rightPillar, topBanner, startLine);
  group.add(startGroup);
  disposables.push(pillarGeo, pillarMat, topBannerGeo, topBannerMat, startLineGeo, startLineMat);

  // Checkpoint Rings
  const checkpointRings: THREE.Mesh[] = [];
  const cpGeo = new THREE.TorusGeometry(9.2, 0.32, 8, 28, Math.PI);
  for (const cp of layout.checkpoints) {
    const cpMat = new THREE.MeshBasicMaterial({
      color: cp.index === 0 ? 0x22d3ee : 0x64748b,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(cpGeo, cpMat);
    ring.position.set(cp.x, 0.2, cp.z);
    ring.rotation.y = Math.atan2(cp.tx, cp.tz);
    group.add(ring);
    checkpointRings.push(ring);
    disposables.push(cpMat);
  }
  disposables.push(cpGeo);

  // Instanced Biome Scenery Props along outside of track
  const propStep = quality === 'low' ? 8 : 4;
  const propCount = Math.floor(count / propStep) * 2;
  const propGeo =
    spec.id === 'neon-metropolis' || spec.id === 'space-circuit'
      ? new THREE.BoxGeometry(5, 22, 5)
      : spec.id === 'desert-velocity'
        ? new THREE.DodecahedronGeometry(4.5)
        : new THREE.ConeGeometry(3.2, 11, 7);

  const propColor =
    spec.id === 'tropical-coast' || spec.id === 'jungle-expedition'
      ? 0x16a34a
      : spec.id === 'desert-velocity'
        ? 0xb45309
        : spec.id === 'alpine-rush'
          ? 0xf1f5f9
          : spec.id === 'space-circuit'
            ? 0x3b82f6
            : 0x312e81;

  const propMat = new THREE.MeshStandardMaterial({
    color: propColor,
    roughness: 0.8,
    emissive: spec.id === 'neon-metropolis' || spec.id === 'space-circuit' ? new THREE.Color(spec.accentColor) : 0x000000,
    emissiveIntensity: spec.id === 'neon-metropolis' ? 0.25 : 0.1
  });

  const instanced = new THREE.InstancedMesh(propGeo, propMat, propCount);
  const dummy = new THREE.Object3D();
  let instanceIdx = 0;

  for (let i = 0; i < count && instanceIdx + 1 < propCount; i += propStep) {
    const wp = wps[i]!;
    for (const side of [-1, 1]) {
      const dist = layout.barrierHalfWidth + 9 + ((i * 7) % 12);
      dummy.position.set(wp.x + wp.nx * dist * side, spec.id === 'neon-metropolis' ? 11 : 5, wp.z + wp.nz * dist * side);
      const scale = 0.85 + ((i + (side > 0 ? 3 : 1)) % 5) * 0.18;
      dummy.scale.set(scale, scale, scale);
      dummy.updateMatrix();
      instanced.setMatrixAt(instanceIdx++, dummy.matrix);
    }
  }
  instanced.count = instanceIdx;
  instanced.instanceMatrix.needsUpdate = true;
  group.add(instanced);
  disposables.push(propGeo, propMat);

  return {
    group,
    checkpointRings,
    dispose: () => {
      for (const item of disposables) {
        item.dispose();
      }
    }
  };
}
