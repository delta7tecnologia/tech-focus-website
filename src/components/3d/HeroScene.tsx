import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* Rack de servidores 3D do hero — 12U com patch panel, switch, servidores, NAS e nobreak.
   Reage ao mouse e à rolagem da página. Tudo é gerado por código (sem arquivos de modelo). */

/* Na pré-visualização, cada elemento recebe o atributo data-tsd-source; o React Three Fiber
   tenta gravá-lo como obj.data.tsd.source e quebra. Este "ralo" absorve esse atributo (só em dev). */
if (import.meta.env.DEV) {
  const ralo: any = new Proxy({}, { get: (_t, k) => (k === 'tsd' ? ralo : undefined), set: () => true });
  for (const proto of [THREE.Object3D.prototype, THREE.Material.prototype, THREE.BufferGeometry.prototype] as any[]) {
    if (!('data' in proto)) Object.defineProperty(proto, 'data', { get: () => ralo, configurable: true });
  }
}

const ORANGE = '#f97316';
const SKY = '#38bdf8';
const GREEN = '#34d399';

type Kind = 'patch' | 'switch' | 'server' | 'nas' | 'ups' | 'blank';

const U = 0.34; // altura de 1U
const W = 1.9; // largura interna
const D = 1.5; // profundidade
const PW = W - 0.16; // largura do painel frontal
const FZ = D / 2; // frente do rack

const LAYOUT: { kind: Kind; u: number }[] = [
  { kind: 'patch', u: 1 },
  { kind: 'switch', u: 1 },
  { kind: 'server', u: 1 },
  { kind: 'server', u: 1 },
  { kind: 'server', u: 2 },
  { kind: 'blank', u: 1 },
  { kind: 'server', u: 1 },
  { kind: 'nas', u: 2 },
  { kind: 'ups', u: 2 },
];
const TOTAL_U = LAYOUT.reduce((a, b) => a + b.u, 0);
const H = TOTAL_U * U;

type Led = { cx: number; cy: number; color: string };
const CW = 768; // largura da textura do painel (px)
const CH = 96; // altura de 1U na textura (px)

/** Desenha o painel frontal de uma unidade e devolve onde ficam os LEDs. */
function desenhaPainel(kind: Kind, u: number): { canvas: HTMLCanvasElement; leds: Led[] } {
  const h = CH * u;
  const c = document.createElement('canvas');
  c.width = CW;
  c.height = h;
  const g = c.getContext('2d')!;
  const leds: Led[] = [];

  g.fillStyle = '#1a263f';
  g.fillRect(0, 0, CW, h);
  g.fillStyle = 'rgba(255,255,255,0.07)';
  g.fillRect(0, 0, CW, 3);
  g.fillStyle = 'rgba(0,0,0,0.35)';
  g.fillRect(0, h - 3, CW, 3);

  const vents = (x0: number, x1: number) => {
    g.fillStyle = '#0a101c';
    for (let x = x0; x < x1; x += 11) for (let y = 14; y < h - 12; y += 11) {
      g.beginPath();
      g.arc(x, y, 2.6, 0, Math.PI * 2);
      g.fill();
    }
  };
  const marca = (x: number, y: number) => {
    g.fillStyle = 'rgba(251,146,60,0.9)';
    g.font = '800 15px Inter, system-ui, sans-serif';
    g.fillText('DELTA7', x, y);
  };

  if (kind === 'server') {
    for (let i = 0; i < 6; i++) {
      g.fillStyle = '#0c1424';
      g.strokeStyle = '#2d3d5e';
      g.lineWidth = 2;
      g.fillRect(24 + i * 62, 14, 54, h - 28);
      g.strokeRect(24 + i * 62, 14, 54, h - 28);
    }
    vents(410, 640);
    leds.push({ cx: 668, cy: h / 2 - 14, color: GREEN }, { cx: 690, cy: h / 2 - 14, color: ORANGE }, { cx: 712, cy: h / 2 - 14, color: SKY });
    marca(654, h - 18);
  } else if (kind === 'nas') {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
      const x = 26 + i * 96;
      const y = 16 + r * ((h - 32) / 2);
      g.fillStyle = '#0c1424';
      g.strokeStyle = '#2d3d5e';
      g.lineWidth = 2;
      g.fillRect(x, y, 86, (h - 32) / 2 - 8);
      g.strokeRect(x, y, 86, (h - 32) / 2 - 8);
      leds.push({ cx: x + 74, cy: y + 10, color: r === 1 && i === 3 ? ORANGE : GREEN });
    }
    vents(430, 650);
    marca(654, h - 20);
  } else if (kind === 'switch') {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) {
      const x = 36 + i * 38;
      const y = 22 + r * 34;
      g.fillStyle = '#0a101c';
      g.strokeStyle = '#3c4d72';
      g.lineWidth = 1.5;
      g.fillRect(x, y, 26, 22);
      g.strokeRect(x, y, 26, 22);
      g.fillStyle = '#25324f';
      g.fillRect(x + 4, y + 4, 18, 6);
      if (r === 0 && i % 2 === 0) leds.push({ cx: x + 13, cy: y - 5, color: i % 4 === 0 ? GREEN : SKY });
    }
    marca(560, 78);
    leds.push({ cx: 708, cy: 30, color: GREEN }, { cx: 730, cy: 30, color: ORANGE });
  } else if (kind === 'patch') {
    for (let i = 0; i < 24; i++) {
      const x = 28 + i * 29.5;
      g.fillStyle = '#0a101c';
      g.strokeStyle = '#3c4d72';
      g.lineWidth = 1.5;
      g.fillRect(x, 30, 22, 28);
      g.strokeRect(x, 30, 22, 28);
      g.fillStyle = i % 3 === 0 ? SKY : i % 3 === 1 ? ORANGE : '#cbd5e1';
      g.fillRect(x + 5, 36, 12, 5);
      g.fillStyle = '#7b8aa8';
      g.font = '600 9px Inter, system-ui, sans-serif';
      g.fillText(String(i + 1), x + 4, 21);
    }
  } else if (kind === 'ups') {
    g.fillStyle = '#06101c';
    g.strokeStyle = '#3c4d72';
    g.lineWidth = 2;
    g.fillRect(34, 28, 150, h - 56);
    g.strokeRect(34, 28, 150, h - 56);
    g.fillStyle = SKY;
    g.font = '700 34px Inter, system-ui, sans-serif';
    g.fillText('100%', 54, h / 2 + 12);
    g.fillStyle = '#0a101c';
    for (let y = 24; y < h - 20; y += 12) g.fillRect(250, y, 380, 5);
    leds.push({ cx: 668, cy: h / 2 - 16, color: GREEN }, { cx: 690, cy: h / 2 - 16, color: GREEN });
    marca(640, h - 22);
  } else {
    g.fillStyle = 'rgba(255,255,255,0.035)';
    for (let x = 0; x < CW; x += 6) g.fillRect(x, 0, 2, h);
  }
  return { canvas: c, leds };
}

/** Pontinho de brilho suave (usado nos LEDs, no chão e nas partículas). */
function texturaBrilho() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type Pointer = { x: number; y: number };

function Rack({ pointer }: { pointer: React.MutableRefObject<Pointer> }) {
  const { gl } = useThree();
  const grupo = useRef<THREE.Group>(null);
  const ledsRef = useRef<THREE.InstancedMesh>(null);
  const glowRef = useRef<THREE.InstancedMesh>(null);

  const brilho = useMemo(() => texturaBrilho(), []);

  const { unidades, leds } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    let topo = H / 2;
    const unidades: { kind: Kind; y: number; h: number; tex: THREE.CanvasTexture }[] = [];
    const leds: { x: number; y: number; color: THREE.Color; fase: number; vel: number; lim: number }[] = [];
    for (const l of LAYOUT) {
      const h = l.u * U;
      const y = topo - h / 2;
      const { canvas, leds: pontos } = desenhaPainel(l.kind, l.u);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      unidades.push({ kind: l.kind, y, h, tex });
      for (const p of pontos) {
        leds.push({
          x: -PW / 2 + (p.cx / CW) * PW,
          y: topo - (p.cy / (CH * l.u)) * h,
          color: new THREE.Color(p.color),
          fase: Math.random() * 10,
          vel: 1.2 + Math.random() * 4.5,
          lim: p.color === GREEN ? -0.55 : 0.1,
        });
      }
      topo -= h;
    }
    return { unidades, leds };
  }, [gl]);

  const cabos = useMemo(() => {
    const sw = unidades[1];
    const alvos = [unidades[2], unidades[3], unidades[4], unidades[6]];
    const cores = [ORANGE, SKY, '#e2e8f0', ORANGE];
    // Cada cabo sai de uma porta do switch, anda rente à borda inferior dele, desce pela calha
    // da direita (um trilho por cabo, bem juntinhos) e entra no servidor pela lateral do painel.
    return alvos.map((alvo, i) => {
      const xs = -PW / 2 + 0.3 + i * 0.1; // porta de saída no switch
      const ys = sw.y - 0.04; // altura da porta (fileira de baixo)
      const rx = PW / 2 - 0.03 - i * 0.045; // trilho vertical (calha)
      const z = FZ + 0.045 + i * 0.022; // cada cabo numa camada, sem atravessar o outro
      const yh = sw.y - U / 2 + 0.035 + i * 0.012; // corredor horizontal rente à borda do switch
      const yt = alvo.y + 0.03; // altura da porta no servidor
      const pts = [
        new THREE.Vector3(xs, ys, FZ + 0.0),
        new THREE.Vector3(xs, ys - 0.015, z * 0.6 + FZ * 0.4 + 0.02),
        new THREE.Vector3(xs + 0.05, yh, z),
        new THREE.Vector3(rx - 0.12, yh, z),
        new THREE.Vector3(rx - 0.02, yh - 0.02, z),
        new THREE.Vector3(rx, yh - 0.08, z),
        new THREE.Vector3(rx, yt + 0.1, z),
        new THREE.Vector3(rx - 0.02, yt + 0.03, z),
        new THREE.Vector3(rx - 0.1, yt, z - 0.01),
        new THREE.Vector3(rx - 0.16, yt, FZ + 0.0),
      ];
      return { curva: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), cor: cores[i] };
    });
  }, [unidades]);

  const caixa = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(W + 0.04, H + 0.1, D + 0.04)), []);

  // Posição fixa dos LEDs (matriz) — as cores mudam a cada quadro.
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    leds.forEach((l, i) => {
      m.makeTranslation(l.x, l.y, FZ - 0.008);
      ledsRef.current?.setMatrixAt(i, m);
      m.makeTranslation(l.x, l.y, FZ - 0.004);
      glowRef.current?.setMatrixAt(i, m);
      ledsRef.current?.setColorAt(i, c.copy(l.color));
      glowRef.current?.setColorAt(i, c.copy(l.color).multiplyScalar(0.7));
    });
    [ledsRef.current, glowRef.current].forEach((mesh) => {
      if (!mesh) return;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    });
  }, [leds]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = grupo.current;
    if (g) {
      const sy = typeof window !== 'undefined' ? window.scrollY : 0;
      const alvoY = -0.62 + pointer.current.x * 0.6 + Math.sin(t * 0.3) * 0.1 + sy * 0.0032;
      const alvoX = 0.1 - pointer.current.y * 0.2;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, alvoY, 3.2, dt);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, alvoX, 3.2, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, Math.sin(t * 0.8) * 0.05 + sy * 0.0012, 3, dt);
    }
    const l = ledsRef.current;
    const gl2 = glowRef.current;
    if (l && gl2) {
      leds.forEach((p, i) => {
        const ligado = Math.sin(t * p.vel + p.fase) > p.lim ? 1 : 0.14;
        l.setColorAt(i, tmp.copy(p.color).multiplyScalar(ligado));
        gl2.setColorAt(i, tmp.copy(p.color).multiplyScalar(ligado * 0.75));
      });
      if (l.instanceColor) l.instanceColor.needsUpdate = true;
      if (gl2.instanceColor) gl2.instanceColor.needsUpdate = true;
    }
  });

  return (
    <group ref={grupo} rotation={[0.1, -0.62, 0]}>
      {/* estrutura */}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * (W / 2), 0, sz * (D / 2 - 0.03)]}>
          <boxGeometry args={[0.07, H + 0.1, 0.07]} />
          <meshStandardMaterial color="#0d1527" metalness={0.8} roughness={0.35} />
        </mesh>
      )))}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, s * (H / 2 + 0.07), 0]}>
          <boxGeometry args={[W + 0.14, 0.08, D + 0.1]} />
          <meshStandardMaterial color="#0d1527" metalness={0.8} roughness={0.32} />
        </mesh>
      ))}
      <mesh position={[0, -H / 2 - 0.2, 0]}>
        <boxGeometry args={[W + 0.04, 0.1, D - 0.1]} />
        <meshStandardMaterial color="#080d19" metalness={0.6} roughness={0.5} />
      </mesh>
      {/* barra laranja no topo (identidade Delta7) */}
      <mesh position={[0, H / 2 + 0.115, FZ + 0.03]}>
        <boxGeometry args={[W + 0.14, 0.025, 0.02]} />
        <meshBasicMaterial color={ORANGE} toneMapped={false} />
      </mesh>
      {/* vidro lateral + contorno */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 + 0.005), 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[D - 0.1, H]} />
          <meshBasicMaterial color={SKY} transparent opacity={0.055} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      ))}
      <lineSegments geometry={caixa}>
        <lineBasicMaterial color={SKY} transparent opacity={0.4} />
      </lineSegments>
      {/* régua de tomadas atrás */}
      <mesh position={[-W / 2 + 0.16, 0, -D / 2 + 0.12]}>
        <boxGeometry args={[0.07, H - 0.3, 0.07]} />
        <meshStandardMaterial color="#1b2740" metalness={0.5} roughness={0.5} />
      </mesh>

      {/* unidades */}
      {unidades.map((un, i) => (
        <group key={i} position={[0, un.y, 0]}>
          <mesh position={[0, 0, FZ - 0.05]}>
            <boxGeometry args={[PW, un.h - 0.03, 0.06]} />
            <meshStandardMaterial color="#141f36" metalness={0.75} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0, FZ - 0.019]}>
            <planeGeometry args={[PW, un.h - 0.03]} />
            <meshStandardMaterial map={un.tex} metalness={0.45} roughness={0.5} />
          </mesh>
          {un.kind !== 'blank' && (
            <mesh position={[0, 0, FZ - 0.05 - (D - 0.4) / 2 - 0.03]}>
              <boxGeometry args={[W - 0.24, un.h - 0.06, D - 0.4]} />
              <meshStandardMaterial color="#0b1424" metalness={0.6} roughness={0.55} />
            </mesh>
          )}
          {/* filete laranja no alto do painel */}
          <mesh position={[0, un.h / 2 - 0.022, FZ - 0.017]}>
            <boxGeometry args={[PW, 0.008, 0.004]} />
            <meshBasicMaterial color={un.kind === 'ups' ? SKY : ORANGE} toneMapped={false} />
          </mesh>
        </group>
      ))}

      {/* LEDs */}
      <instancedMesh ref={ledsRef} args={[undefined, undefined, leds.length]} frustumCulled={false}>
        <planeGeometry args={[0.022, 0.022]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[undefined, undefined, leds.length]} frustumCulled={false}>
        <planeGeometry args={[0.12, 0.12]} />
        <meshBasicMaterial map={brilho} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </instancedMesh>

      {/* cabos de rede */}
      {cabos.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c.curva, 140, 0.011, 8, false]} />
          <meshStandardMaterial color={c.cor} roughness={0.55} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

/** Piso brilhante, anéis e partículas ao redor do rack. */
function Ambiente({ leve }: { leve: boolean }) {
  const brilho = useMemo(() => texturaBrilho(), []);
  const aneis = useRef<THREE.Group>(null);
  const pts = useRef<THREE.Points>(null);
  const N = leve ? 70 : 150;

  const { geo, base } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const cor = new Float32Array(N * 3);
    const ba = new Float32Array(N * 2);
    const a = new THREE.Color(ORANGE);
    const b = new THREE.Color(SKY);
    for (let i = 0; i < N; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 1.7 + Math.random() * 1.9;
      pos.set([Math.cos(ang) * r, (Math.random() - 0.5) * 5.6, Math.sin(ang) * r], i * 3);
      const c = Math.random() > 0.55 ? a : b;
      cor.set([c.r, c.g, c.b], i * 3);
      ba[i * 2] = ang;
      ba[i * 2 + 1] = r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    return { geo, base: ba };
  }, [N]);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (aneis.current) aneis.current.rotation.y = t * 0.12;
    const p = pts.current;
    if (p) {
      const pos = p.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < N; i++) {
        let y = pos.getY(i) + dt * (0.12 + (i % 5) * 0.03);
        if (y > 2.9) y = -2.9;
        const ang = base[i * 2] + t * 0.05;
        pos.setXYZ(i, Math.cos(ang) * base[i * 2 + 1], y, Math.sin(ang) * base[i * 2 + 1]);
      }
      pos.needsUpdate = true;
    }
  });

  const y = -H / 2 - 0.27;
  return (
    <>
      <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.6, 5.6]} />
        <meshBasicMaterial map={brilho} color={ORANGE} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={aneis} position={[0, y + 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        {[1.7, 2.1, 2.5].map((r, i) => (
          <mesh key={r}>
            <ringGeometry args={[r, r + 0.012, 96, 1, 0, Math.PI * (1.45 - i * 0.2)]} />
            <meshBasicMaterial color={i === 1 ? ORANGE : SKY} transparent opacity={0.5 - i * 0.1} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <points ref={pts} geometry={geo}>
        <pointsMaterial size={leve ? 0.09 : 0.075} map={brilho} vertexColors transparent opacity={0.85} blending={THREE.AdditiveBlending} depthWrite={false} sizeAttenuation toneMapped={false} />
      </points>
    </>
  );
}

export default function HeroScene({
  pointer, ativo, leve,
}: { pointer: React.MutableRefObject<Pointer>; ativo: boolean; leve: boolean }) {
  // Libera o contexto WebGL ao sair da página.
  const canvas = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => () => {
    const gl = canvas.current?.getContext('webgl2') || canvas.current?.getContext('webgl');
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  return (
    <Canvas
      frameloop={ativo ? 'always' : 'never'}
      dpr={leve ? [1, 1.25] : [1, 1.75]}
      camera={{ position: [0, 0.35, 10.6], fov: 32 }}
      gl={{ alpha: true, antialias: !leve, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        canvas.current = gl.domElement;
        gl.setClearColor(0x000000, 0);
      }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.9} color="#9fb4e8" />
      <directionalLight position={[3, 4, 6]} intensity={2.6} color="#ffffff" />
      <pointLight position={[-4, -1.5, 4]} intensity={60} color={ORANGE} distance={14} />
      <pointLight position={[4, 2, -3]} intensity={70} color={SKY} distance={14} />
      <Rack pointer={pointer} />
      <Ambiente leve={leve} />
    </Canvas>
  );
}
