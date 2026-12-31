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

interface CapabilitiesScene3DProps {
  activeIndex: number;
  className?: string;
}

/**
 * Interactive Three.js isometric software-architecture stack.
 * Five precision modular tiers correspond directly to Arya's 5 capability groups;
 * hovering/selecting any capability elevates its layer and energizes its signal conduits.
 */
export function CapabilitiesScene3D({
  activeIndex,
  className = '',
}: CapabilitiesScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeIdxRef = useRef(activeIndex);

  useEffect(() => {
    activeIdxRef.current = activeIndex;
  }, [activeIndex]);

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
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 50);
    camera.position.set(5.4, 4.1, 6.2);
    camera.lookAt(0, 0.05, 0);

    const envTex = attachRoomEnvironment(renderer, scene, 0.05);

    scene.add(new THREE.HemisphereLight(0x8bb6f0, 0x0e1620, 0.85));
    const key = new THREE.DirectionalLight(0xeef4ff, 2.0);
    key.position.set(5, 8, 5);
    scene.add(key);

    const cobaltLight = new THREE.PointLight(0x4d78ff, 14, 16, 2);
    cobaltLight.position.set(-3, 2.5, 3);
    scene.add(cobaltLight);

    const iceLight = new THREE.PointLight(0x72d8e7, 9, 14, 2);
    iceLight.position.set(3.5, 0.5, -2);
    scene.add(iceLight);

    const brushTex = createBrushedMetalRoughnessTexture();

    const baseFrameMat = new THREE.MeshPhysicalMaterial({
      color: 0x162230,
      metalness: 0.82,
      roughness: 0.42,
      roughnessMap: brushTex,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0x5c7186,
      metalness: 0.92,
      roughness: 0.24,
      roughnessMap: brushTex,
    });

    const stackGroup = new THREE.Group();
    scene.add(stackGroup);

    // 5 stacked architectural software modules:
    // 0: Programming (foundation core)
    // 1: Web Development (interface & API tier)
    // 2: AI and Data (tensor/matrix block layer)
    // 3: Cloud (distributed node lattice)
    // 4: Databases and Tools (persistence slab & bus pins)
    interface TierRecord {
      group: THREE.Group;
      baseY: number;
      edgeMat: THREE.LineBasicMaterial;
      glowMat: THREE.MeshStandardMaterial;
      moduleMat: THREE.MeshPhysicalMaterial;
    }

    const tiers: TierRecord[] = [];
    const tierCount = 5;
    const spacing = 0.62;

    const createRoundedPlate = (w: number, d: number, h: number) => {
      const s = new THREE.Shape();
      const hw = w / 2;
      const hd = d / 2;
      const r = 0.14;
      s.moveTo(-hw + r, -hd);
      s.lineTo(hw - r, -hd);
      s.quadraticCurveTo(hw, -hd, hw, -hd + r);
      s.lineTo(hw, hd - r);
      s.quadraticCurveTo(hw, hd, hw - r, hd);
      s.lineTo(-hw + r, hd);
      s.quadraticCurveTo(-hw, hd, -hw, hd - r);
      s.lineTo(-hw, -hd + r);
      s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
      const geo = new THREE.ExtrudeGeometry(s, {
        depth: h,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.025,
        bevelSegments: 2,
      });
      geo.rotateX(Math.PI / 2);
      geo.translate(0, h / 2, 0);
      return geo;
    };

    const slabGeo = createRoundedPlate(3.1, 2.35, 0.14);
    const edgeGeo = new THREE.EdgesGeometry(slabGeo, 25);

    for (let i = 0; i < tierCount; i++) {
      const tierGroup = new THREE.Group();
      const baseY = (i - (tierCount - 1) / 2) * spacing;
      tierGroup.position.y = baseY;
      stackGroup.add(tierGroup);

      const moduleMat = new THREE.MeshPhysicalMaterial({
        color: 0x182534,
        metalness: 0.78,
        roughness: 0.36,
        roughnessMap: brushTex,
        clearcoat: 0.2,
      });
      const plate = new THREE.Mesh(slabGeo, moduleMat);
      tierGroup.add(plate);

      const edgeMat = new THREE.LineBasicMaterial({
        color: i === activeIndex ? 0x72d8e7 : 0x4d78ff,
        transparent: true,
        opacity: i === activeIndex ? 0.9 : 0.22,
      });
      tierGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));

      const glowMat = new THREE.MeshStandardMaterial({
        color: 0x4d78ff,
        emissive: 0x4d78ff,
        emissiveIntensity: i === activeIndex ? 1.8 : 0.15,
        roughness: 0.2,
        metalness: 0.5,
      });

      // Distinct architectural sub-components per tier (no identical blocks!)
      if (i === 0) {
        // Programming: structured logic bus strips
        for (let k = -2; k <= 2; k++) {
          const strip = new THREE.Mesh(
            new THREE.BoxGeometry(2.35, 0.045, 0.14),
            k === 0 ? glowMat : steelMat,
          );
          strip.position.set(0, 0.11, k * 0.34);
          tierGroup.add(strip);
        }
      } else if (i === 1) {
        // Web Development: split viewport & API interface planes
        const left = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 1.65), baseFrameMat);
        left.position.set(-0.68, 0.12, 0);
        tierGroup.add(left);
        const rightTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.72), glowMat);
        rightTop.position.set(0.7, 0.12, -0.45);
        tierGroup.add(rightTop);
        const rightBot = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.72), steelMat);
        rightBot.position.set(0.7, 0.12, 0.45);
        tierGroup.add(rightBot);
      } else if (i === 2) {
        // AI & Data: precision 4x3 tensor/compute matrix array
        const cellGeo = new THREE.BoxGeometry(0.42, 0.11, 0.42);
        for (let gx = 0; gx < 4; gx++) {
          for (let gz = 0; gz < 3; gz++) {
            const isCore = (gx === 1 || gx === 2) && gz === 1;
            const cell = new THREE.Mesh(cellGeo, isCore ? glowMat : steelMat);
            cell.position.set((gx - 1.5) * 0.58, 0.13, (gz - 1) * 0.56);
            tierGroup.add(cell);
          }
        }
      } else if (i === 3) {
        // Cloud: distributed cluster nodes linked by raised traces
        const nodePos = [
          [-0.95, -0.55],
          [0.0, 0.0],
          [0.95, -0.45],
          [-0.75, 0.6],
          [0.85, 0.6],
        ];
        nodePos.forEach(([nx, nz], idx) => {
          const node = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.22, 0.14, 6),
            idx === 1 ? glowMat : steelMat,
          );
          node.position.set(nx, 0.14, nz);
          tierGroup.add(node);
        });
        const hubPts = [
          new THREE.Vector3(-0.95, 0.14, -0.55),
          new THREE.Vector3(0, 0.14, 0),
          new THREE.Vector3(0.95, 0.14, -0.45),
          new THREE.Vector3(0, 0.14, 0),
          new THREE.Vector3(-0.75, 0.14, 0.6),
          new THREE.Vector3(0, 0.14, 0),
          new THREE.Vector3(0.85, 0.14, 0.6),
        ];
        tierGroup.add(
          new THREE.LineSegments(
            new THREE.BufferGeometry().setFromPoints(hubPts),
            edgeMat,
          ),
        );
      } else {
        // Databases & Tools: cylindrical storage array + index rails
        for (let k = -1; k <= 1; k++) {
          const disk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.42, 0.42, 0.12, 32),
            k === 0 ? glowMat : steelMat,
          );
          disk.position.set(k * 0.92, 0.13, 0);
          tierGroup.add(disk);
        }
      }

      // Corner structural guide pins connecting vertically
      const corners = [
        [-1.32, -0.94],
        [1.32, -0.94],
        [-1.32, 0.94],
        [1.32, 0.94],
      ];
      corners.forEach(([cx, cz]) => {
        const collar = new THREE.Mesh(
          new THREE.CylinderGeometry(0.055, 0.055, 0.18, 12),
          steelMat,
        );
        collar.position.set(cx, 0, cz);
        tierGroup.add(collar);
      });

      tiers.push({ group: tierGroup, baseY, edgeMat, glowMat, moduleMat });
    }

    // 4 Continuous vertical structural steel rods anchoring the modular stack
    const rodGeo = new THREE.CylinderGeometry(0.022, 0.022, spacing * tierCount + 0.45, 10);
    [
      [-1.32, -0.94],
      [1.32, -0.94],
      [-1.32, 0.94],
      [1.32, 0.94],
    ].forEach(([cx, cz]) => {
      const rod = new THREE.Mesh(rodGeo, baseFrameMat);
      rod.position.set(cx, 0, cz);
      stackGroup.add(rod);
    });

    // Animated optical data packets gliding vertically along corner bus rails
    const packetGeo = new THREE.BoxGeometry(0.06, 0.22, 0.06);
    const packetMat = new THREE.MeshBasicMaterial({ color: 0x72d8e7 });
    const packets = [
      { x: -1.32, z: -0.94, offset: 0.0, speed: 0.36 },
      { x: 1.32, z: -0.94, offset: 0.42, speed: 0.28 },
      { x: 1.32, z: 0.94, offset: 0.72, speed: 0.32 },
    ].map((cfg) => {
      const mesh = new THREE.Mesh(packetGeo, packetMat);
      mesh.position.set(cfg.x, 0, cfg.z);
      stackGroup.add(mesh);
      return { ...cfg, mesh };
    });

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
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
    window.addEventListener('resize', onResize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.02 },
    );
    observer.observe(container);

    const reduced = prefersReducedMotion();
    if (!isSoftwareGl) renderer.compile(scene, camera);

    const targetColorActive = new THREE.Color(0x72d8e7);
    const targetColorIdle = new THREE.Color(0x4d78ff);
    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (visible) {
        if (!reduced) elapsed += dt;

        const sel = Math.max(0, Math.min(tierCount - 1, activeIdxRef.current));
        // Slight exploded separation & highlight on the selected capability tier
        for (let i = 0; i < tiers.length; i++) {
          const t = tiers[i];
          const isActive = i === sel;
          const push = i > sel ? 0.22 : i < sel ? -0.14 : 0;
          const targetY = t.baseY + push;
          t.group.position.y = THREE.MathUtils.damp(t.group.position.y, targetY, 5.2, dt);
          t.edgeMat.opacity = THREE.MathUtils.damp(
            t.edgeMat.opacity,
            isActive ? 0.96 : 0.2,
            6,
            dt,
          );
          t.edgeMat.color.lerp(isActive ? targetColorActive : targetColorIdle, 0.08);
          t.glowMat.emissiveIntensity = THREE.MathUtils.damp(
            t.glowMat.emissiveIntensity,
            isActive ? 2.1 : 0.12,
            5.5,
            dt,
          );
          t.moduleMat.color.setHex(isActive ? 0x1e3044 : 0x14202d);
        }

        // Gentle orbital sway + pointer depth
        stackGroup.rotation.y = THREE.MathUtils.damp(
          stackGroup.rotation.y,
          Math.sin(elapsed * 0.22) * 0.14 + pointer.x * 0.16,
          2.6,
          dt,
        );
        stackGroup.rotation.x = THREE.MathUtils.damp(
          stackGroup.rotation.x,
          -pointer.y * 0.07,
          2.6,
          dt,
        );

        const railSpan = spacing * (tierCount - 1) + 0.35;
        for (let i = 0; i < packets.length; i++) {
          const p = packets[i];
          const phase = (elapsed * p.speed + p.offset) % 1;
          p.mesh.position.y = -railSpan / 2 + phase * railSpan;
        }

        renderer.render(scene, camera);
      }

      if (reduced) return;

      scheduleNextFrame(renderer, isSoftwareGl, tick, (id, isTimeout) => {
        rafId = id;
        rafIsTimeout = isTimeout;
      });
    };

    tick();

    return () => {
      disposed = true;
      if (rafIsTimeout) window.clearTimeout(rafId);
      else window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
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
