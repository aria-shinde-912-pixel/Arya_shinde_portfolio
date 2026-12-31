import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../lib/gsap';
import {
  attachRoomEnvironment,
  createBrushedMetalRoughnessTexture,
  createStudioRenderer,
  disposeSceneResources,
  scheduleNextFrame,
} from './threeUtils';

interface HeroScene3DProps {
  className?: string;
}

/**
 * Precision-engineered 3D mechanical ring rig & recessed circuit bus environment
 * mounted strictly behind Arya's real transparent-background portrait cutout.
 */
export function HeroScene3D({ className = '' }: HeroScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let rafIsTimeout = false;
    let visible = true;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;
    try {
      const bundle = createStudioRenderer(true);
      renderer = bundle.renderer;
      isSoftwareGl = bundle.isSoftwareGl;
    } catch {
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    renderer.domElement.className = 'w-full h-full block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a1017, 0.085);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.15, 7.6);

    const envTex = attachRoomEnvironment(renderer, scene, 0.045);

    // Balanced cool/precision studio lighting rig
    const hemi = new THREE.HemisphereLight(0x8bb6f0, 0x0a1017, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xeef4ff, 2.2);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const cobaltRim = new THREE.PointLight(0x4d78ff, 18, 18, 2);
    cobaltRim.position.set(-4.2, 2.2, 2.2);
    scene.add(cobaltRim);

    const iceRim = new THREE.PointLight(0x72d8e7, 11, 16, 2);
    iceRim.position.set(4.1, -1.8, 1.8);
    scene.add(iceRim);

    // Shared PBR materials
    const brushTex = createBrushedMetalRoughnessTexture();
    const darkGraphite = new THREE.MeshPhysicalMaterial({
      color: 0x16212e,
      metalness: 0.86,
      roughness: 0.36,
      roughnessMap: brushTex,
      clearcoat: 0.15,
    });
    const machinedSteel = new THREE.MeshPhysicalMaterial({
      color: 0x5c7084,
      metalness: 0.94,
      roughness: 0.22,
      roughnessMap: brushTex,
      clearcoat: 0.35,
    });
    const slateAnodized = new THREE.MeshStandardMaterial({
      color: 0x101822,
      metalness: 0.6,
      roughness: 0.56,
    });
    const cobaltAccent = new THREE.MeshStandardMaterial({
      color: 0x4d78ff,
      emissive: 0x4d78ff,
      emissiveIntensity: 1.5,
      metalness: 0.4,
      roughness: 0.2,
    });
    const iceAccent = new THREE.MeshStandardMaterial({
      color: 0x72d8e7,
      emissive: 0x72d8e7,
      emissiveIntensity: 1.35,
      metalness: 0.3,
      roughness: 0.2,
    });

    // Root rig positioned behind upper portrait silhouette
    const rig = new THREE.Group();
    rig.position.set(0, 0.32, -0.6);
    scene.add(rig);

    // 1. Outer precision stator ring assembly (beveled segmented arcs)
    const outerGroup = new THREE.Group();
    rig.add(outerGroup);

    const mainTorus = new THREE.Mesh(
      new THREE.TorusGeometry(2.55, 0.055, 20, 128),
      machinedSteel,
    );
    outerGroup.add(mainTorus);

    const outerHousingRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.74, 0.09, 12, 108),
      darkGraphite,
    );
    outerHousingRing.position.z = -0.18;
    outerGroup.add(outerHousingRing);

    // Beveled extruded sector brackets mounted flush around outer ring
    const createArcBracket = (innerR: number, outerR: number, startAngle: number, arcLen: number, depth: number) => {
      const shape = new THREE.Shape();
      shape.absarc(0, 0, outerR, startAngle, startAngle + arcLen, false);
      shape.absarc(0, 0, innerR, startAngle + arcLen, startAngle, true);
      shape.closePath();
      return new THREE.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.015,
        bevelSegments: 2,
        curveSegments: 28,
      });
    };

    const bracketAngles = [0.2, Math.PI * 0.68, Math.PI * 1.24, Math.PI * 1.72];
    bracketAngles.forEach((a, i) => {
      const arc = i % 2 === 0 ? 0.82 : 0.48;
      const exactGeo = createArcBracket(2.48, 2.84, a, arc, 0.13);
      const mesh = new THREE.Mesh(
        exactGeo,
        i % 2 === 0 ? darkGraphite : machinedSteel,
      );
      mesh.position.set(0, 0, -0.08 + (i % 2) * 0.1);
      outerGroup.add(mesh);
    });

    // Instanced radial calibration ticks on outer ring (72 crisp ticks)
    const tickCount = 72;
    const tickGeo = new THREE.BoxGeometry(0.016, 0.11, 0.03);
    const ticks = new THREE.InstancedMesh(tickGeo, machinedSteel, tickCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const isMajor = i % 6 === 0;
      const r = 2.38;
      dummy.position.set(Math.cos(angle) * r, Math.sin(angle) * r, 0.06);
      dummy.rotation.set(0, 0, angle - Math.PI / 2);
      dummy.scale.set(isMajor ? 1.7 : 0.85, isMajor ? 1.6 : 0.8, 1);
      dummy.updateMatrix();
      ticks.setMatrixAt(i, dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    ticks.computeBoundingSphere();
    outerGroup.add(ticks);

    // 2. Tilted mid gimbal ring with dual optical accent rails
    const gimbalGroup = new THREE.Group();
    gimbalGroup.rotation.set(0.32, -0.22, 0);
    rig.add(gimbalGroup);

    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.02, 0.042, 16, 112),
      darkGraphite,
    );
    gimbalGroup.add(midRing);

    const midAccent = new THREE.Mesh(
      new THREE.TorusGeometry(1.94, 0.012, 10, 96, Math.PI * 1.15),
      cobaltAccent,
    );
    midAccent.rotation.z = 0.65;
    gimbalGroup.add(midAccent);

    const midAccent2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.09, 0.01, 10, 96, Math.PI * 0.62),
      iceAccent,
    );
    midAccent2.rotation.z = Math.PI + 0.35;
    gimbalGroup.add(midAccent2);

    // Radial machined struts joining gimbal ring subtly
    const strutGeo = new THREE.BoxGeometry(0.036, 0.32, 0.07);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const strut = new THREE.Mesh(strutGeo, machinedSteel);
      strut.position.set(Math.cos(a) * 1.98, Math.sin(a) * 1.98, 0);
      strut.rotation.z = a - Math.PI / 2;
      gimbalGroup.add(strut);
    }

    // 3. Inner deep-set counter-rotating precision ring
    const innerGroup = new THREE.Group();
    innerGroup.position.z = -0.7;
    innerGroup.rotation.set(-0.24, 0.28, 0);
    rig.add(innerGroup);

    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.56, 0.06, 18, 96),
      slateAnodized,
    );
    innerGroup.add(innerRing);

    const innerHairline = new THREE.Mesh(
      new THREE.TorusGeometry(1.66, 0.01, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x72d8e7, transparent: true, opacity: 0.45 }),
    );
    innerGroup.add(innerHairline);

    // 4. Recessed architectural backing circuit traces (clean right-angled PCB geometry)
    const circuitGroup = new THREE.Group();
    circuitGroup.position.set(0, -0.05, -2.0);
    rig.add(circuitGroup);

    const backPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(7.2, 8.8),
      new THREE.MeshStandardMaterial({
        color: 0x0b121b,
        metalness: 0.35,
        roughness: 0.85,
      }),
    );
    backPlate.position.z = -0.08;
    circuitGroup.add(backPlate);

    // Orthogonal circuit trace lines + signal packets
    const traceSpecs: THREE.Vector3[][] = [
      [new THREE.Vector3(-3.2, 2.2, 0), new THREE.Vector3(-1.8, 2.2, 0), new THREE.Vector3(-1.2, 1.6, 0), new THREE.Vector3(-0.3, 1.6, 0)],
      [new THREE.Vector3(-3.4, 0.9, 0), new THREE.Vector3(-2.1, 0.9, 0), new THREE.Vector3(-1.7, 0.5, 0), new THREE.Vector3(-0.9, 0.5, 0)],
      [new THREE.Vector3(-3.1, -0.9, 0), new THREE.Vector3(-1.6, -0.9, 0), new THREE.Vector3(-1.0, -1.5, 0), new THREE.Vector3(-0.2, -1.5, 0)],
      [new THREE.Vector3(3.2, 1.9, 0), new THREE.Vector3(2.0, 1.9, 0), new THREE.Vector3(1.5, 1.4, 0), new THREE.Vector3(0.7, 1.4, 0)],
      [new THREE.Vector3(3.4, 0.1, 0), new THREE.Vector3(2.2, 0.1, 0), new THREE.Vector3(1.6, -0.5, 0), new THREE.Vector3(0.6, -0.5, 0)],
      [new THREE.Vector3(3.1, -1.6, 0), new THREE.Vector3(1.9, -1.6, 0), new THREE.Vector3(1.2, -2.3, 0), new THREE.Vector3(0.2, -2.3, 0)],
      [new THREE.Vector3(-1.8, 3.6, 0), new THREE.Vector3(-1.8, 2.7, 0), new THREE.Vector3(-1.2, 2.1, 0)],
      [new THREE.Vector3(1.7, 3.6, 0), new THREE.Vector3(1.7, 2.5, 0), new THREE.Vector3(1.1, 1.9, 0)],
    ];

    const traceMat = new THREE.LineBasicMaterial({
      color: 0x3b587a,
      transparent: true,
      opacity: 0.48,
    });
    const activePulses: { curve: THREE.CurvePath<THREE.Vector3>; mesh: THREE.Mesh; speed: number; offset: number }[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.036, 10, 10);

    traceSpecs.forEach((pts, idx) => {
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      circuitGroup.add(new THREE.Line(geo, traceMat));

      const curvePath = new THREE.CurvePath<THREE.Vector3>();
      for (let i = 0; i < pts.length - 1; i++) {
        curvePath.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
      }
      const mesh = new THREE.Mesh(pulseGeo, idx % 2 === 0 ? cobaltAccent : iceAccent);
      circuitGroup.add(mesh);
      activePulses.push({
        curve: curvePath,
        mesh,
        speed: 0.14 + (idx % 3) * 0.045,
        offset: (idx * 0.27) % 1,
      });

      // Terminal solder pads at endpoints
      const pad = new THREE.Mesh(
        new THREE.RingGeometry(0.035, 0.06, 16),
        new THREE.MeshBasicMaterial({ color: 0x72d8e7, transparent: true, opacity: 0.5 }),
      );
      pad.position.copy(pts[pts.length - 1]);
      pad.position.z = 0.01;
      circuitGroup.add(pad);
    });

    // Subtle pointer & scroll targets (pre-allocated)
    const pointer = { x: 0, y: 0 };
    const smoothed = { x: 0, y: 0 };
    let scrollFactor = 0;
    const _pulsePos = new THREE.Vector3();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onScroll = () => {
      const max = Math.max(1, window.innerHeight);
      scrollFactor = THREE.MathUtils.clamp(window.scrollY / max, 0, 1.5);
    };

    const onResize = () => {
      const r = container.getBoundingClientRect();
      const w = Math.max(1, r.width);
      const h = Math.max(1, r.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const reduced = prefersReducedMotion();
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (visible) {
        if (!reduced) {
          elapsed += dt;
          outerGroup.rotation.z = elapsed * 0.045;
          gimbalGroup.rotation.z = -elapsed * 0.075;
          gimbalGroup.rotation.x = 0.32 + Math.sin(elapsed * 0.25) * 0.08;
          innerGroup.rotation.z = elapsed * 0.11;
          innerGroup.rotation.y = 0.28 + Math.cos(elapsed * 0.22) * 0.1;

          for (let i = 0; i < activePulses.length; i++) {
            const p = activePulses[i];
            const t = (elapsed * p.speed + p.offset) % 1;
            p.curve.getPointAt(t, _pulsePos);
            p.mesh.position.copy(_pulsePos);
          }
        }

        smoothed.x = THREE.MathUtils.damp(smoothed.x, pointer.x, 3.2, dt);
        smoothed.y = THREE.MathUtils.damp(smoothed.y, pointer.y, 3.2, dt);

        rig.rotation.y = smoothed.x * 0.14 + scrollFactor * 0.12;
        rig.rotation.x = -smoothed.y * 0.09 + scrollFactor * 0.1;
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          7.6 - scrollFactor * 0.85,
          3.0,
          dt,
        );
        camera.lookAt(0, 0.25, -0.6);

        renderer.render(scene, camera);
      }

      if (reduced) {
        // Draw single crisp frame under reduced motion
        return;
      }

      scheduleNextFrame(renderer, isSoftwareGl, renderFrame, (id, isTimeout) => {
        rafId = id;
        rafIsTimeout = isTimeout;
      });
    };

    renderFrame();

    return () => {
      disposed = true;
      if (rafIsTimeout) window.clearTimeout(rafId);
      else window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      brushTex.dispose();
      disposeSceneResources(scene, renderer, envTex);
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`w-full h-full ${className}`}
    />
  );
}
