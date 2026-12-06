import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getVehicleSpec, type VehicleId } from '@edu-racing/shared';
import { buildVehicleMesh } from '../game/VehicleMeshFactory.js';

interface Garage3DPreviewProps {
  vehicleId: VehicleId;
  paintColor?: string;
  accentColor?: string;
}

export function Garage3DPreview({ vehicleId, paintColor, accentColor }: Garage3DPreviewProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const dragAngleRef = useRef({ yaw: 0.6, dragging: false, lastX: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );
    camera.position.set(0, 2.3, 6.4);
    camera.lookAt(0, 0.6, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 1.3);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.8);
    keyLight.position.set(5, 8, 6);
    const rimLight = new THREE.PointLight(0x06b6d4, 2.4, 20);
    rimLight.position.set(-4, 3, -4);
    scene.add(hemi, keyLight, rimLight);

    // Showroom turntable disc
    const discGeo = new THREE.CylinderGeometry(3.2, 3.4, 0.18, 40);
    const discMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.6,
      roughness: 0.25
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.y = -0.09;
    scene.add(disc);

    const baseSpec = getVehicleSpec(vehicleId);
    const customizedSpec = {
      ...baseSpec,
      primaryColor: paintColor ?? baseSpec.primaryColor,
      accentColor: accentColor ?? baseSpec.accentColor
    };
    const rig = buildVehicleMesh(customizedSpec, false);
    scene.add(rig.root);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!dragAngleRef.current.dragging) {
        dragAngleRef.current.yaw += 0.008;
      }
      rig.root.rotation.y = dragAngleRef.current.yaw;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      discGeo.dispose();
      discMat.dispose();
      renderer.dispose();
    };
  }, [vehicleId, paintColor, accentColor]);

  return (
    <div
      ref={mountRef}
      title="Seret untuk memutar kendaraan 360°"
      onPointerDown={(e) => {
        dragAngleRef.current.dragging = true;
        dragAngleRef.current.lastX = e.clientX;
      }}
      onPointerMove={(e) => {
        if (!dragAngleRef.current.dragging) return;
        const dx = e.clientX - dragAngleRef.current.lastX;
        dragAngleRef.current.lastX = e.clientX;
        dragAngleRef.current.yaw += dx * 0.015;
      }}
      onPointerUp={() => {
        dragAngleRef.current.dragging = false;
      }}
      onPointerLeave={() => {
        dragAngleRef.current.dragging = false;
      }}
      className="w-full h-64 sm:h-72 rounded-2xl border border-cyan-500/30 bg-gradient-to-b from-[#0f172a] to-[#0B1021] cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
