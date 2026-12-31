import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../lib/gsap';
import {
  attachRoomEnvironment,
  createBrushedMetalRoughnessTexture,
  createStudioRenderer,
  disposeSceneResources,
  fbm2D,
  scheduleNextFrame,
} from './threeUtils';

export type ProjectSceneMode = 'careerboost' | 'ascend' | 'udaan';

interface ProjectScene3DProps {
  mode: ProjectSceneMode;
  active?: boolean;
  className?: string;
}

type CareerIcon =
  | 'profile'
  | 'skills'
  | 'resume'
  | 'roles'
  | 'guidance'
  | 'opportunities'
  | 'step';

function drawCareerIcon(
  ctx: CanvasRenderingContext2D,
  icon: CareerIcon,
  cx: number,
  cy: number,
  size: number,
  stroke: string,
) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const r = size * 0.42;

  switch (icon) {
    case 'profile': {
      ctx.beginPath();
      ctx.arc(cx, cy - r * 0.3, r * 0.34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + r * 0.78, r * 0.68, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      break;
    }
    case 'skills': {
      const bw = r * 0.32;
      const gap = r * 0.22;
      const x0 = cx - bw * 1.5 - gap;
      const base = cy + r * 0.7;
      ctx.strokeRect(x0, base - r * 0.55, bw, r * 0.55);
      ctx.strokeRect(x0 + bw + gap, base - r * 0.95, bw, r * 0.95);
      ctx.strokeRect(x0 + (bw + gap) * 2, base - r * 1.38, bw, r * 1.38);
      break;
    }
    case 'resume': {
      const w = r * 1.12;
      const h = r * 1.44;
      const x0 = cx - w / 2;
      const y0 = cy - h / 2;
      ctx.strokeRect(x0, y0, w, h);
      for (let i = 0; i < 3; i++) {
        const ly = y0 + h * (0.28 + i * 0.22);
        ctx.beginPath();
        ctx.moveTo(x0 + w * 0.2, ly);
        ctx.lineTo(x0 + w * (i === 2 ? 0.6 : 0.8), ly);
        ctx.stroke();
      }
      break;
    }
    case 'roles': {
      // Minimal briefcase outline
      const w = r * 1.42;
      const h = r * 0.96;
      const x0 = cx - w / 2;
      const y0 = cy - h / 2 + r * 0.14;
      ctx.strokeRect(x0, y0, w, h);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.34, y0);
      ctx.lineTo(cx - r * 0.34, y0 - r * 0.3);
      ctx.lineTo(cx + r * 0.34, y0 - r * 0.3);
      ctx.lineTo(cx + r * 0.34, y0);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x0, y0 + h * 0.44);
      ctx.lineTo(x0 + w, y0 + h * 0.44);
      ctx.stroke();
      break;
    }
    case 'guidance': {
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.38, cy - r * 0.38);
      ctx.lineTo(cx + r * 0.12, cy + r * 0.12);
      ctx.lineTo(cx - r * 0.38, cy + r * 0.38);
      ctx.lineTo(cx - r * 0.12, cy - r * 0.12);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'opportunities': {
      // Upward diamond / milestone star
      ctx.beginPath();
      ctx.moveTo(cx, cy - r * 0.84);
      ctx.lineTo(cx + r * 0.56, cy);
      ctx.lineTo(cx, cy + r * 0.84);
      ctx.lineTo(cx - r * 0.56, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'step': {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.5, cy + r * 0.4);
      ctx.lineTo(cx, cy - r * 0.35);
      ctx.lineTo(cx + r * 0.5, cy + r * 0.4);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function createPlaqueTexture(
  title: string,
  subtitle: string,
  accentHex: string,
  icon: CareerIcon,
  maxAnisotropy: number,
  compact = false,
): THREE.CanvasTexture {
  const w = compact ? 384 : 512;
  const h = compact ? 112 : 168;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Dark brushed-slate card backing
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#121d2b');
    bg.addColorStop(1, '#0b121c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle hairline border + accent edge
    ctx.strokeStyle = 'rgba(114, 216, 231, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    ctx.fillStyle = accentHex;
    ctx.fillRect(4, 4, 10, h - 8);

    if (compact) {
      // Compact stage nameplate (used on Ascend terraces & Udaan pins)
      ctx.fillStyle = '#EEF2F5';
      ctx.font = '600 34px "IBM Plex Mono", "Space Grotesk", ui-monospace, monospace';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 34, subtitle ? h * 0.4 : h * 0.52, w - 52);

      if (subtitle) {
        ctx.fillStyle = accentHex;
        ctx.font = '500 20px "IBM Plex Mono", ui-monospace, monospace';
        ctx.fillText(subtitle, 34, h * 0.74, w - 52);
      }
    } else {
      // Full icon + label career destination plaque
      ctx.strokeStyle = 'rgba(163, 176, 190, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(132, 28);
      ctx.lineTo(132, h - 28);
      ctx.stroke();

      drawCareerIcon(ctx, icon, 72, h / 2, 74, accentHex);

      ctx.fillStyle = '#EEF2F5';
      ctx.font = '600 38px "Space Grotesk", "Inter", system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, 158, h * 0.39, w - 180);

      ctx.fillStyle = accentHex;
      ctx.font = '500 21px "IBM Plex Mono", ui-monospace, monospace';
      ctx.fillText(subtitle, 158, h * 0.71, w - 180);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCompassFloorTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0a121c';
    ctx.fillRect(0, 0, size, size);

    const cx = size * 0.32;
    const cy = size * 0.62;

    // Concentric compass arcs centered around the PROFILE origin
    const radii = [150, 290, 440, 600, 760];
    radii.forEach((rad, i) => {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(77, 120, 255, 0.19)' : 'rgba(114, 216, 231, 0.13)';
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.setLineDash(i % 2 === 1 ? [10, 12] : []);
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Fine directional radial ticks
    for (let deg = 0; deg < 360; deg += 15) {
      const a = (deg * Math.PI) / 180;
      const inner = deg % 45 === 0 ? 120 : 140;
      const outer = deg % 45 === 0 ? 760 : 162;
      ctx.strokeStyle = deg % 45 === 0 ? 'rgba(114, 216, 231, 0.12)' : 'rgba(163, 176, 190, 0.1)';
      ctx.lineWidth = deg % 45 === 0 ? 2 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
      ctx.stroke();
    }

    // Subtle orthogonal technical hairlines
    ctx.strokeStyle = 'rgba(38, 57, 79, 0.25)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= 12; i++) {
      const p = (i / 12) * size;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createBeveledPlaqueMesh(
  width: number,
  height: number,
  tex: THREE.CanvasTexture,
  frameMat: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const depth = 0.06;

  // Machined metallic frame backing
  const frame = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.07, height + 0.07, depth),
    frameMat,
  );
  group.add(frame);

  // Crisp illuminated face plane slightly forward (no z-fighting)
  const faceMat = new THREE.MeshBasicMaterial({
    map: tex,
    toneMapped: false,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width, height), faceMat);
  face.position.z = depth / 2 + 0.008;
  group.add(face);

  return group;
}

function buildBriefcaseMesh(
  bodyMat: THREE.Material,
  metalMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  const shape = new THREE.Shape();
  const w = 0.52;
  const h = 0.36;
  const r = 0.05;
  shape.moveTo(-w / 2 + r, -h / 2);
  shape.lineTo(w / 2 - r, -h / 2);
  shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r);
  shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  shape.lineTo(-w / 2, -h / 2 + r);
  shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);

  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelSize: 0.018,
      bevelThickness: 0.018,
      bevelSegments: 2,
    }),
    bodyMat,
  );
  body.position.z = -0.07;
  g.add(body);

  // Mid seam & twin metallic clasps
  const seam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.024, 0.18), accentMat);
  seam.position.y = 0.03;
  g.add(seam);

  for (const cx of [-0.14, 0.14]) {
    const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.2), metalMat);
    clasp.position.set(cx, 0.03, 0);
    g.add(clasp);
  }

  // Handle arch
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, h / 2, 0),
    new THREE.Vector3(-0.12, h / 2 + 0.11, 0),
    new THREE.Vector3(0.12, h / 2 + 0.11, 0),
    new THREE.Vector3(0.14, h / 2, 0),
  ]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(handleCurve, 18, 0.022, 8, false), metalMat);
  g.add(handle);

  return g;
}

function buildResumeStackMesh(
  bodyMat: THREE.Material,
  lineMat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Primary translucent document slab
  const docBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.035), bodyMat);
  docBack.rotation.y = -0.18;
  g.add(docBack);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.62, 0.025),
    new THREE.MeshPhysicalMaterial({
      color: 0x162436,
      metalness: 0.35,
      roughness: 0.32,
      transparent: true,
      opacity: 0.92,
    }),
  );
  backing.position.set(-0.08, -0.05, -0.07);
  backing.rotation.y = -0.18;
  g.add(backing);

  // Abstract resume header avatar dot + structured lines
  const linesGroup = new THREE.Group();
  linesGroup.rotation.y = -0.18;
  linesGroup.position.z = 0.025;

  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.012), accentMat);
  badge.position.set(-0.13, 0.19, 0);
  linesGroup.add(badge);

  const headerLine = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.03, 0.012), accentMat);
  headerLine.position.set(0.055, 0.21, 0);
  linesGroup.add(headerLine);

  const subLine = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.016, 0.012), lineMat);
  subLine.position.set(0.025, 0.16, 0);
  linesGroup.add(subLine);

  const barSpecs = [
    [0.34, 0.06],
    [0.28, 0.0],
    [0.34, -0.08],
    [0.24, -0.14],
    [0.31, -0.22],
  ];
  for (const [bw, by] of barSpecs) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.02, 0.012), lineMat);
    bar.position.set(-0.17 + bw / 2, by, 0);
    linesGroup.add(bar);
  }
  g.add(linesGroup);

  return g;
}

/**
 * Dedicated Three.js interactive 3D visualizations for CareerBoost AI, Ascend AI,
 * and Udaan AI. Each mode renders unmistakably career-focused procedural 3D
 * architecture, beveled symbols, PBR materials, and crisp conceptual CanvasTexture
 * labels with zero photographs or fabricated statistics.
 */
export function ProjectScene3D({
  mode,
  active = true,
  className = '',
}: ProjectScene3DProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !active) return;

    let disposed = false;
    let rafId = 0;
    let rafIsTimeout = false;
    let visible = true;

    let renderer: THREE.WebGLRenderer;
    let isSoftwareGl = false;
    try {
      const bundle = createStudioRenderer(false);
      renderer = bundle.renderer;
      isSoftwareGl = bundle.isSoftwareGl;
    } catch {
      return;
    }

    const rect = container.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);
    renderer.setSize(width, height, false);
    renderer.setClearColor(0x070c12, 1);
    renderer.domElement.className = 'w-full h-full block';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070c12);
    scene.fog = new THREE.FogExp2(0x070c12, mode === 'udaan' ? 0.052 : 0.036);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    const envTex = attachRoomEnvironment(renderer, scene, 0.05);

    scene.add(new THREE.HemisphereLight(0x8bb6f0, 0x070c12, 0.95));
    const keyLight = new THREE.DirectionalLight(0xeef4ff, 2.2);
    keyLight.position.set(6, 10, 7);
    scene.add(keyLight);

    const cobaltPt = new THREE.PointLight(0x4d78ff, 24, 24, 2);
    cobaltPt.position.set(-4.6, 4.2, 3.6);
    scene.add(cobaltPt);

    const icePt = new THREE.PointLight(0x72d8e7, 16, 20, 2);
    icePt.position.set(4.8, 3.0, -2.0);
    scene.add(icePt);

    const brushTex = createBrushedMetalRoughnessTexture();
    const graphiteMat = new THREE.MeshPhysicalMaterial({
      color: 0x172331,
      metalness: 0.82,
      roughness: 0.36,
      roughnessMap: brushTex,
      clearcoat: 0.24,
    });
    const steelMat = new THREE.MeshPhysicalMaterial({
      color: 0x627b94,
      metalness: 0.9,
      roughness: 0.24,
      roughnessMap: brushTex,
    });
    const cobaltEmit = new THREE.MeshStandardMaterial({
      color: 0x4d78ff,
      emissive: 0x4d78ff,
      emissiveIntensity: 1.65,
      roughness: 0.2,
    });
    const iceEmit = new THREE.MeshStandardMaterial({
      color: 0x72d8e7,
      emissive: 0x72d8e7,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    });
    const paleBarMat = new THREE.MeshStandardMaterial({
      color: 0xd9e4ee,
      emissive: 0x72d8e7,
      emissiveIntensity: 0.28,
      roughness: 0.35,
    });

    const root = new THREE.Group();
    scene.add(root);

    let animateFn: (elapsed: number, dt: number) => void = () => {};

    if (mode === 'careerboost') {
      // CAREERBOOST AI — 3D Career Guidance & Pathway Network
      camera.position.set(0.0, 3.55, 8.7);
      camera.lookAt(0.0, 0.88, -0.35);

      // Ground compass deck centered around the learner profile origin
      const deckTex = createCompassFloorTexture(maxAniso);
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(11.4, 0.22, 8.0),
        new THREE.MeshStandardMaterial({
          map: deckTex,
          metalness: 0.35,
          roughness: 0.68,
        }),
      );
      plinth.position.y = -0.14;
      root.add(plinth);

      // Origin hub: YOUR PROFILE
      const hubPos = new THREE.Vector3(-2.6, 0.38, 1.35);
      const hubBase = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.94, 0.38, 6), graphiteMat);
      hubBase.position.set(hubPos.x, 0.16, hubPos.z);
      root.add(hubBase);

      const hubRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.036, 12, 48), iceEmit);
      hubRing.rotation.x = Math.PI / 2;
      hubRing.position.set(hubPos.x, 0.38, hubPos.z);
      root.add(hubRing);

      const hubCompassTick = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.015, 8, 6), steelMat);
      hubCompassTick.rotation.x = Math.PI / 2;
      hubCompassTick.position.set(hubPos.x, 0.22, hubPos.z);
      root.add(hubCompassTick);

      // Subtle glowing vertical profile totem sphere + shoulder arc silhouette
      const personGroup = new THREE.Group();
      personGroup.position.set(hubPos.x, 0.88, hubPos.z);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 18, 18), iceEmit);
      head.position.y = 0.22;
      personGroup.add(head);
      const shoulders = new THREE.Mesh(
        new THREE.TorusGeometry(0.24, 0.055, 10, 24, Math.PI),
        steelMat,
      );
      shoulders.position.y = -0.15;
      personGroup.add(shoulders);
      root.add(personGroup);

      const profileTex = createPlaqueTexture(
        'PROFILE',
        'STUDENT ORIGIN',
        '#72D8E7',
        'profile',
        maxAniso,
      );
      const profilePlaque = createBeveledPlaqueMesh(1.42, 0.46, profileTex, steelMat);
      profilePlaque.position.set(hubPos.x, 1.56, hubPos.z);
      root.add(profilePlaque);

      // Five unmistakably career-oriented destinations with physical 3D symbols + plaques
      interface CareerNode {
        title: string;
        subtitle: string;
        icon: CareerIcon;
        pos: THREE.Vector3;
        h: number;
        w: number;
        d: number;
        accentHex: string;
        emitMat: THREE.MeshStandardMaterial;
        artifact: 'skills' | 'resume' | 'roles' | 'guidance' | 'opportunities';
      }

      const nodes: CareerNode[] = [
        {
          title: 'SKILLS',
          subtitle: 'CORE STRENGTHS',
          icon: 'skills',
          pos: new THREE.Vector3(-0.95, 0, -1.65),
          h: 0.92,
          w: 0.96,
          d: 0.86,
          accentHex: '#72D8E7',
          emitMat: iceEmit,
          artifact: 'skills',
        },
        {
          title: 'RESUME',
          subtitle: 'CV & PORTFOLIO',
          icon: 'resume',
          pos: new THREE.Vector3(-0.05, 0, 0.85),
          h: 0.72,
          w: 0.92,
          d: 0.82,
          accentHex: '#4D78FF',
          emitMat: cobaltEmit,
          artifact: 'resume',
        },
        {
          title: 'GUIDANCE',
          subtitle: 'DIRECTION & FIT',
          icon: 'guidance',
          pos: new THREE.Vector3(1.15, 0, -2.05),
          h: 1.32,
          w: 0.94,
          d: 0.88,
          accentHex: '#72D8E7',
          emitMat: iceEmit,
          artifact: 'guidance',
        },
        {
          title: 'ROLES',
          subtitle: 'CAREER TRACKS',
          icon: 'roles',
          pos: new THREE.Vector3(2.45, 0, 0.55),
          h: 0.98,
          w: 1.0,
          d: 0.88,
          accentHex: '#4D78FF',
          emitMat: cobaltEmit,
          artifact: 'roles',
        },
        {
          title: 'OPPORTUNITIES',
          subtitle: 'NEXT MILESTONES',
          icon: 'opportunities',
          pos: new THREE.Vector3(3.15, 0, -1.35),
          h: 1.62,
          w: 1.06,
          d: 0.94,
          accentHex: '#72D8E7',
          emitMat: iceEmit,
          artifact: 'opportunities',
        },
      ];

      const floatingArtifacts: { obj: THREE.Object3D; baseY: number; phase: number; spin: number }[] = [];
      const plaques: THREE.Group[] = [profilePlaque];
      const travelers: {
        curve: THREE.QuadraticBezierCurve3;
        mesh: THREE.Mesh;
        speed: number;
        off: number;
      }[] = [];
      const chevronGeo = new THREE.ConeGeometry(0.068, 0.19, 4);
      chevronGeo.rotateX(Math.PI / 2);

      nodes.forEach((n, idx) => {
        // Stepped brushed-graphite tower
        const tower = new THREE.Mesh(new THREE.BoxGeometry(n.w, n.h, n.d), graphiteMat);
        tower.position.set(n.pos.x, n.h / 2, n.pos.z);
        root.add(tower);

        const cap = new THREE.Mesh(new THREE.BoxGeometry(n.w + 0.08, 0.07, n.d + 0.08), steelMat);
        cap.position.set(n.pos.x, n.h + 0.035, n.pos.z);
        root.add(cap);

        const trim = new THREE.Mesh(new THREE.BoxGeometry(n.w * 0.72, 0.035, n.d * 0.72), n.emitMat);
        trim.position.set(n.pos.x, n.h + 0.085, n.pos.z);
        root.add(trim);

        const edges = new THREE.LineSegments(
          new THREE.EdgesGeometry(tower.geometry),
          new THREE.LineBasicMaterial({
            color: idx % 2 === 0 ? 0x72d8e7 : 0x4d78ff,
            transparent: true,
            opacity: 0.28,
          }),
        );
        edges.position.copy(tower.position);
        root.add(edges);

        // Distinct procedural 3D career symbol hovering cleanly above each pedestal
        let artifactObj: THREE.Object3D;
        let baseY = n.h + 0.44;
        if (n.artifact === 'skills') {
          const bars = new THREE.Group();
          const hs = [0.24, 0.4, 0.56];
          hs.forEach((bh, bi) => {
            const b = new THREE.Mesh(
              new THREE.BoxGeometry(0.14, bh, 0.14),
              bi === 2 ? iceEmit : bi === 1 ? cobaltEmit : steelMat,
            );
            b.position.set((bi - 1) * 0.21, bh / 2, 0);
            bars.add(b);
          });
          baseY = n.h + 0.14;
          artifactObj = bars;
        } else if (n.artifact === 'resume') {
          artifactObj = buildResumeStackMesh(steelMat, paleBarMat, cobaltEmit);
          baseY = n.h + 0.48;
        } else if (n.artifact === 'roles') {
          artifactObj = buildBriefcaseMesh(graphiteMat, steelMat, cobaltEmit);
          baseY = n.h + 0.36;
        } else if (n.artifact === 'guidance') {
          const comp = new THREE.Group();
          const outer = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 12, 36), steelMat);
          comp.add(outer);
          const needle = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), iceEmit);
          needle.scale.set(0.48, 1.85, 0.48);
          needle.rotation.z = -0.32;
          comp.add(needle);
          baseY = n.h + 0.42;
          artifactObj = comp;
        } else {
          const beacon = new THREE.Group();
          const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), iceEmit);
          diamond.scale.set(0.9, 1.35, 0.9);
          beacon.add(diamond);
          const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 10, 32), cobaltEmit);
          halo.rotation.x = Math.PI / 2;
          beacon.add(halo);
          baseY = n.h + 0.45;
          artifactObj = beacon;
        }
        artifactObj.position.set(n.pos.x, baseY, n.pos.z);
        root.add(artifactObj);
        floatingArtifacts.push({
          obj: artifactObj,
          baseY,
          phase: idx * 1.15,
          spin: n.artifact === 'resume' ? 0 : 0.48 + (idx % 2) * 0.22,
        });

        // Crisp high-DPI beveled career plaque above artifact
        const tex = createPlaqueTexture(n.title, n.subtitle, n.accentHex, n.icon, maxAniso);
        const plaqueW = n.title.length > 9 ? 1.66 : 1.4;
        const plaque = createBeveledPlaqueMesh(plaqueW, 0.46, tex, steelMat);
        plaque.position.set(n.pos.x, n.h + (n.artifact === 'resume' ? 1.1 : 1.0), n.pos.z);
        root.add(plaque);
        plaques.push(plaque);

        // Curved spline career pathway from PROFILE origin to destination
        const endPt = new THREE.Vector3(n.pos.x, n.h + 0.04, n.pos.z);
        const midPt = new THREE.Vector3(
          (hubPos.x + endPt.x) * 0.5,
          Math.max(hubPos.y, endPt.y) + 0.36 + (idx % 2) * 0.14,
          (hubPos.z + endPt.z) * 0.5 + (idx % 2 === 0 ? -0.42 : 0.42),
        );
        const curve = new THREE.QuadraticBezierCurve3(hubPos, midPt, endPt);
        const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 44, 0.036, 10, false), steelMat);
        root.add(tube);

        const rail = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(curve.getPoints(48)),
          new THREE.LineBasicMaterial({
            color: idx % 2 === 0 ? 0x72d8e7 : 0x4d78ff,
            transparent: true,
            opacity: 0.78,
          }),
        );
        rail.position.y = 0.052;
        root.add(rail);

        const traveler = new THREE.Mesh(chevronGeo, n.emitMat);
        root.add(traveler);
        travelers.push({ curve, mesh: traveler, speed: 0.22 + idx * 0.03, off: idx * 0.21 });
      });

      const _pt = new THREE.Vector3();
      const _next = new THREE.Vector3();
      const _worldTarget = new THREE.Vector3();
      animateFn = (elapsed) => {
        const swayY = -0.06 + Math.sin(elapsed * 0.22) * 0.14;
        root.rotation.y = swayY;
        root.updateMatrixWorld(true);
        hubRing.rotation.z = elapsed * 0.42;
        hubCompassTick.rotation.z = -elapsed * 0.15;
        personGroup.position.y = 0.88 + Math.sin(elapsed * 1.1) * 0.04;

        // Keep plaques gently counter-rotated so text stays razor-crisp facing viewer
        for (let i = 0; i < plaques.length; i++) {
          plaques[i].rotation.y = -swayY * 0.85;
        }
        for (let i = 0; i < floatingArtifacts.length; i++) {
          const a = floatingArtifacts[i];
          a.obj.position.y = a.baseY + Math.sin(elapsed * 1.25 + a.phase) * 0.045;
          if (a.spin > 0) a.obj.rotation.y = elapsed * a.spin * 0.55;
        }
        for (let i = 0; i < travelers.length; i++) {
          const tr = travelers[i];
          const u = (elapsed * tr.speed + tr.off) % 1;
          tr.curve.getPointAt(u, _pt);
          tr.curve.getPointAt(Math.min(0.999, u + 0.025), _next);
          tr.mesh.position.copy(_pt);
          _worldTarget.copy(_next).applyMatrix4(root.matrixWorld);
          tr.mesh.lookAt(_worldTarget);
        }
      };
    } else if (mode === 'ascend') {
      // ASCEND AI — Staged Career Preparation & Readiness Roadmap
      camera.position.set(4.5, 3.6, 7.6);
      camera.lookAt(0.0, 0.55, 0.1);

      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(10.5, 0.16, 10),
        new THREE.MeshStandardMaterial({ color: 0x0b121c, metalness: 0.45, roughness: 0.7 }),
      );
      floor.position.y = -1.35;
      root.add(floor);

      const stages = [
        { step: '01', name: 'FOUNDATION', accent: '#4D78FF' },
        { step: '02', name: 'SKILLS', accent: '#4D78FF' },
        { step: '03', name: 'PRACTICE', accent: '#72D8E7' },
        { step: '04', name: 'PROJECTS', accent: '#4D78FF' },
        { step: '05', name: 'INTERVIEWS', accent: '#72D8E7' },
        { step: '06', name: 'READINESS', accent: '#72D8E7' },
      ];

      const slabs: { group: THREE.Group; baseY: number; edgeMat: THREE.MeshStandardMaterial }[] = [];
      const labels: THREE.Group[] = [];

      stages.forEach((st, i) => {
        const g = new THREE.Group();
        const x = (i - (stages.length - 1) / 2) * 1.12;
        const baseY = -0.98 + i * 0.48;
        const z = -i * 0.24 + 0.62;
        g.position.set(x, baseY, z);

        const slabDepth = 2.28 - i * 0.06;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, slabDepth), graphiteMat);
        g.add(slab);

        // Support riser pillar descending to plinth
        const pillarH = baseY + 1.27;
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.4, pillarH, 0.4), steelMat);
        pillar.position.set(0, -pillarH / 2 - 0.09, -0.32);
        g.add(pillar);

        // Smoked-glass balustrade
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(1.1, 0.34, 0.03),
          new THREE.MeshPhysicalMaterial({
            color: 0x9ac8f0,
            transparent: true,
            opacity: 0.18,
            roughness: 0.1,
            metalness: 0.1,
          }),
        );
        glass.position.set(0, 0.26, slabDepth / 2 - 0.06);
        g.add(glass);

        // Illuminated leading edge bar
        const edgeMat = new THREE.MeshStandardMaterial({
          color: 0x4d78ff,
          emissive: i === stages.length - 1 ? 0x72d8e7 : 0x4d78ff,
          emissiveIntensity: 0.5,
          roughness: 0.2,
        });
        const strip = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.035, 0.055), edgeMat);
        strip.position.set(0, 0.09, slabDepth / 2);
        g.add(strip);

        // Career stage nameplate mounted cleanly above front terrace
        const labelTex = createPlaqueTexture(
          st.name,
          `STAGE ${st.step}`,
          st.accent,
          'step',
          maxAniso,
          true,
        );
        const label = createBeveledPlaqueMesh(1.06, 0.31, labelTex, steelMat);
        label.position.set(0, 0.58, slabDepth / 2 - 0.05);
        g.add(label);
        labels.push(label);

        // Minimal stage-specific 3D career artifact accents
        if (st.name === 'SKILLS') {
          [0.18, 0.3, 0.42].forEach((bh, bi) => {
            const b = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, bh, 0.11),
              bi === 2 ? iceEmit : cobaltEmit,
            );
            b.position.set((bi - 1) * 0.17, 0.09 + bh / 2, -0.25);
            g.add(b);
          });
        } else if (st.name === 'PROJECTS') {
          const stack = buildResumeStackMesh(steelMat, paleBarMat, cobaltEmit);
          stack.scale.setScalar(0.68);
          stack.position.set(0, 0.34, -0.2);
          g.add(stack);
        } else if (st.name === 'READINESS') {
          const summit = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceEmit);
          summit.scale.set(0.85, 1.35, 0.85);
          summit.position.set(0, 0.42, -0.2);
          g.add(summit);
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.022, 10, 32), cobaltEmit);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(0, 0.42, -0.2);
          g.add(ring);
        }

        root.add(g);
        slabs.push({ group: g, baseY, edgeMat });
      });

      // Diagonal structural progression spine + climbing signal marker
      const spineCurve = new THREE.CatmullRomCurve3(
        slabs.map((s) => new THREE.Vector3(s.group.position.x, s.baseY - 0.12, s.group.position.z - 0.32)),
      );
      root.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(spineCurve, 40, 0.042, 10, false),
          new THREE.MeshBasicMaterial({ color: 0x72d8e7, transparent: true, opacity: 0.65 }),
        ),
      );

      animateFn = (elapsed) => {
        const swayY = Math.sin(elapsed * 0.2) * 0.12;
        root.rotation.y = swayY;
        const wave = (elapsed * 0.72) % (stages.length + 2);
        for (let i = 0; i < slabs.length; i++) {
          const dist = Math.abs(wave - i);
          const energy = Math.max(0, 1 - dist / 1.45);
          slabs[i].edgeMat.emissiveIntensity = 0.28 + energy * 2.15;
          slabs[i].group.position.y = slabs[i].baseY + Math.sin(elapsed * 1.1 + i * 0.6) * 0.032;
          labels[i].rotation.y = -swayY * 0.5 + 0.32;
        }
      };
    } else {
      // UDAAN AI — Procedural 3D Opportunity Discovery Map (Scholarships & Career Routes)
      camera.position.set(0, 4.35, 6.8);
      camera.lookAt(0, 0.35, 0);

      const segs = 56;
      const size = 8.6;
      const geo = new THREE.PlaneGeometry(size, size * 0.78, segs, segs);
      geo.rotateX(-Math.PI / 2);

      const posAttr = geo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);
      const lowCol = new THREE.Color(0x0b1522);
      const highCol = new THREE.Color(0x284768);
      const peakCol = new THREE.Color(0x72d8e7);
      const _c = new THREE.Color();

      const getElevation = (x: number, z: number) => {
        const edgeFade =
          Math.max(0, 1 - Math.pow(Math.abs(x) / (size * 0.52), 2.6)) *
          Math.max(0, 1 - Math.pow(Math.abs(z) / (size * 0.41), 2.6));
        const n = fbm2D(x * 0.42 + 4.2, z * 0.42 + 1.8, 4);
        return Math.max(0, (n - 0.18) * 2.35 * edgeFade);
      };

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const h = getElevation(x, z);
        posAttr.setY(i, h);
        const t = THREE.MathUtils.clamp(h / 1.45, 0, 1);
        if (t < 0.72) _c.lerpColors(lowCol, highCol, t / 0.72);
        else _c.lerpColors(highCol, peakCol, (t - 0.72) / 0.28);
        colors[i * 3] = _c.r;
        colors[i * 3 + 1] = _c.g;
        colors[i * 3 + 2] = _c.b;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const terrainMesh = new THREE.Mesh(
        geo,
        new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.78,
          metalness: 0.28,
        }),
      );
      root.add(terrainMesh);

      const wireMesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: 0x4d78ff,
          wireframe: true,
          transparent: true,
          opacity: 0.15,
        }),
      );
      wireMesh.position.y = 0.012;
      root.add(wireMesh);

      const beacons: { x: number; z: number; title: string; sub: string; accent: string }[] = [
        { x: -2.45, z: 0.85, title: 'SKILLS', sub: 'LEARN & GROW', accent: '#72D8E7' },
        { x: -0.85, z: -0.65, title: 'GUIDANCE', sub: 'PATHWAY FIT', accent: '#4D78FF' },
        { x: 0.85, z: 0.65, title: 'CAREERS', sub: 'ROLE DISCOVERY', accent: '#72D8E7' },
        { x: 2.35, z: -0.75, title: 'OPPORTUNITIES', sub: 'NEXT STEPS', accent: '#4D78FF' },
        { x: 0.25, z: -1.75, title: 'SCHOLARSHIPS', sub: 'ACCESS & AID', accent: '#72D8E7' },
      ];
      const pinPts = beacons.map((b) => new THREE.Vector3(b.x, getElevation(b.x, b.z), b.z));
      const pinLabels: THREE.Group[] = [];

      pinPts.forEach((p, idx) => {
        const b = beacons[idx];
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8), steelMat);
        stem.position.set(p.x, p.y + 0.28, p.z);
        root.add(stem);

        const beacon = new THREE.Mesh(
          new THREE.SphereGeometry(0.082, 12, 12),
          idx % 2 === 0 ? iceEmit : cobaltEmit,
        );
        beacon.position.set(p.x, p.y + 0.56, p.z);
        root.add(beacon);

        const baseRing = new THREE.Mesh(
          new THREE.RingGeometry(0.1, 0.17, 24),
          new THREE.MeshBasicMaterial({
            color: idx % 2 === 0 ? 0x72d8e7 : 0x4d78ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.68,
          }),
        );
        baseRing.rotation.x = -Math.PI / 2;
        baseRing.position.set(p.x, p.y + 0.03, p.z);
        root.add(baseRing);

        const tagTex = createPlaqueTexture(b.title, b.sub, b.accent, 'step', maxAniso, true);
        const tagW = b.title.length > 9 ? 1.38 : 1.08;
        const tag = createBeveledPlaqueMesh(tagW, 0.31, tagTex, steelMat);
        tag.position.set(p.x, p.y + 0.88, p.z);
        root.add(tag);
        pinLabels.push(tag);
      });

      const arcPairs: [number, number][] = [
        [0, 1],
        [1, 2],
        [1, 4],
        [2, 3],
        [4, 3],
      ];
      const arcTravelers: {
        curve: THREE.QuadraticBezierCurve3;
        mesh: THREE.Mesh;
        speed: number;
        off: number;
      }[] = [];
      const pulseGeo = new THREE.SphereGeometry(0.058, 10, 10);

      arcPairs.forEach(([a, b], idx) => {
        const start = new THREE.Vector3(pinPts[a].x, pinPts[a].y + 0.54, pinPts[a].z);
        const end = new THREE.Vector3(pinPts[b].x, pinPts[b].y + 0.54, pinPts[b].z);
        const mid = start.clone().lerp(end, 0.5);
        mid.y += 0.82 + start.distanceTo(end) * 0.14;
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        root.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints(curve.getPoints(44)),
            new THREE.LineBasicMaterial({
              color: idx % 2 === 0 ? 0x72d8e7 : 0x4d78ff,
              transparent: true,
              opacity: 0.72,
            }),
          ),
        );
        const tr = new THREE.Mesh(pulseGeo, idx % 2 === 0 ? iceEmit : cobaltEmit);
        root.add(tr);
        arcTravelers.push({ curve, mesh: tr, speed: 0.25 + idx * 0.04, off: idx * 0.31 });
      });

      const _pt = new THREE.Vector3();
      animateFn = (elapsed) => {
        const swayY = Math.sin(elapsed * 0.18) * 0.18;
        root.rotation.y = swayY;
        for (let i = 0; i < pinLabels.length; i++) {
          pinLabels[i].rotation.y = -swayY * 0.9;
        }
        for (let i = 0; i < arcTravelers.length; i++) {
          const tr = arcTravelers[i];
          tr.curve.getPointAt((elapsed * tr.speed + tr.off) % 1, _pt);
          tr.mesh.position.copy(_pt);
        }
      };
    }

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

    let lastTime = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (visible) {
        if (!reduced) elapsed += dt;
        animateFn(elapsed, dt);
        root.rotation.x = THREE.MathUtils.damp(root.rotation.x, -pointer.y * 0.045, 2.5, dt);
        root.position.x = THREE.MathUtils.damp(root.position.x, pointer.x * 0.14, 2.5, dt);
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
  }, [mode, active]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`w-full h-full bg-[#070C12] ${className}`}
    />
  );
}
