import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* Rack de TI 12U em 3D para o hero. Visual sóbrio, de projeto técnico: faces em cinza neutro,
   portas e parafusos reais, LEDs de status pequenos e luz branca de estúdio — sem brilho, neon
   nem partículas. Reage de leve ao mouse e à rolagem. Tudo é gerado por código. */

/* Na pré-visualização, cada elemento recebe o atributo data-tsd-source; o React Three Fiber
   tenta gravá-lo como obj.data.tsd.source e quebra. Este "ralo" absorve esse atributo (só em dev). */
if (import.meta.env.DEV) {
  const ralo: any = new Proxy({}, { get: (_t, k) => (k === 'tsd' ? ralo : undefined), set: () => true });
  for (const proto of [THREE.Object3D.prototype, THREE.Material.prototype, THREE.BufferGeometry.prototype] as any[]) {
    if (!('data' in proto)) Object.defineProperty(proto, 'data', { get: () => ralo, configurable: true });
  }
}

type Kind = 'patch' | 'org' | 'switch' | 'server' | 'ups' | 'blank';

const U = 0.34; // altura de 1U
const W = 1.9; // largura do padrão 19"
const D = 1.5; // profundidade do rack
const PW = W - 0.16; // largura do painel frontal
const FZ = D / 2; // frente do rack

const LED_ON = '#35d07f';
const LED_OFF = '#56606a';

const LAYOUT: { kind: Kind; u: number }[] = [
  { kind: 'patch', u: 1 },
  { kind: 'org', u: 1 },
  { kind: 'switch', u: 1 },
  { kind: 'blank', u: 1 },
  { kind: 'server', u: 1 },
  { kind: 'server', u: 1 },
  { kind: 'server', u: 2 },
  { kind: 'blank', u: 1 },
  { kind: 'ups', u: 2 },
  { kind: 'blank', u: 1 },
];
const TOTAL_U = LAYOUT.reduce((a, b) => a + b.u, 0);
const H = TOTAL_U * U;

const FACE: Record<Kind, string> = {
  patch: '#1c1e22', org: '#16181b', switch: '#c9cdd2', server: '#1c1e22', ups: '#1c1e22', blank: '#2b2e33',
};
const EAR: Record<Kind, string> = {
  patch: '#4a4e55', org: '#8b9199', switch: '#8b9199', server: '#4a4e55', ups: '#4a4e55', blank: '#8b9199',
};

type Led = { cx: number; cy: number; on: boolean; pisca: boolean };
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

  g.fillStyle = FACE[kind];
  g.fillRect(0, 0, CW, h);
  g.fillStyle = kind === 'switch' ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.06)';
  g.fillRect(0, 0, CW, 2);
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.fillRect(0, h - 2, CW, 2);

  const porta = (x: number, y: number, w: number, hh: number) => {
    g.fillStyle = '#2e3136';
    g.fillRect(x - w / 2 - 2, y - hh / 2 - 2, w + 4, hh + 4);
    g.fillStyle = '#07080a';
    g.fillRect(x - w / 2 + 3, y - hh / 2 + 3, w - 6, hh - 6);
  };

  if (kind === 'patch') {
    for (let i = 0; i < 24; i++) {
      const x = 52 + i * 28.5;
      g.fillStyle = '#3b3f45';
      g.fillRect(x - 12, 18, 24, 28);
      g.fillStyle = '#07080a';
      g.fillRect(x - 7, 24, 14, 16);
      g.fillStyle = '#8e959e';
      g.font = '600 9px Inter, system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillText(String(i + 1), x, 12);
    }
    g.fillStyle = '#b4b8be';
    g.fillRect(40, 62, 688, 4);
  } else if (kind === 'org') {
    g.fillStyle = '#0b0c0e';
    g.fillRect(30, 10, CW - 60, 8);
    g.fillRect(30, h - 18, CW - 60, 8);
    for (let i = 0; i < 8; i++) g.fillRect(40 + i * 96, 14, 16, h - 28);
  } else if (kind === 'switch') {
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) porta(90 + i * 34, 30 + r * 34, 22, 20);
    porta(580, 30, 22, 20);
    porta(580, 64, 22, 20);
    g.fillStyle = '#b4b8be';
    g.fillRect(36, 20, 40, 44);
    g.fillStyle = '#8e959e';
    g.fillRect(40, 26, 32, 4);
    g.fillRect(40, 36, 24, 3);
    leds.push({ cx: 650, cy: 26, on: true, pisca: true }, { cx: 668, cy: 26, on: true, pisca: true }, { cx: 686, cy: 26, on: false, pisca: false });
  } else if (kind === 'server') {
    for (let r = 0; r < u; r++) for (let i = 0; i < 8; i++) {
      const x = 44 + i * 64;
      const y = r * CH + 14;
      g.fillStyle = '#34383e';
      g.fillRect(x, y, 54, CH - 28);
      g.fillStyle = '#b4b8be';
      g.fillRect(x + 16, y + (CH - 28) / 2 - 1, 22, 2);
    }
    g.fillStyle = '#b4b8be';
    g.beginPath();
    g.arc(722, h / 2, 8, 0, Math.PI * 2);
    g.fill();
    leds.push({ cx: 690, cy: 22, on: true, pisca: true }, { cx: 706, cy: 22, on: false, pisca: false });
  } else if (kind === 'ups') {
    g.fillStyle = '#2a6a93';
    g.fillRect(40, h / 2 - 26, 150, 40);
    g.fillStyle = '#9ec9e6';
    g.font = '600 24px Inter, system-ui, sans-serif';
    g.textAlign = 'left';
    g.fillText('100%', 54, h / 2 + 6);
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#34383e';
      g.beginPath();
      g.arc(230 + i * 28, h / 2 - 6, 9, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#07080a';
    for (let y = 22; y < h - 18; y += 12) g.fillRect(400, y, 300, 5);
    leds.push({ cx: 230, cy: h / 2 + 26, on: true, pisca: false }, { cx: 258, cy: h / 2 + 26, on: true, pisca: false }, { cx: 286, cy: h / 2 + 26, on: false, pisca: false });
  }
  return { canvas: c, leds };
}

/** Sombra suave sob o rack. */
function texturaSombra() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,0.75)');
  gr.addColorStop(0.55, 'rgba(0,0,0,0.3)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type Pointer = { x: number; y: number };

function Rack({ pointer }: { pointer: React.MutableRefObject<Pointer> }) {
  const { gl } = useThree();
  const grupo = useRef<THREE.Group>(null);
  const ledsRef = useRef<THREE.InstancedMesh>(null);
  const parafusos = useRef<THREE.InstancedMesh>(null);

  const sombra = useMemo(() => texturaSombra(), []);

  const { unidades, leds, nParafusos } = useMemo(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    let topo = H / 2;
    const unidades: { kind: Kind; y: number; h: number; tex: THREE.CanvasTexture | null }[] = [];
    const leds: { x: number; y: number; on: boolean; pisca: boolean; fase: number; vel: number }[] = [];
    let nParafusos = 0;
    for (const l of LAYOUT) {
      const h = l.u * U;
      const y = topo - h / 2;
      const { canvas, leds: pontos } = desenhaPainel(l.kind, l.u);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      unidades.push({ kind: l.kind, y, h, tex });
      nParafusos += 4;
      for (const p of pontos) {
        leds.push({
          x: -PW / 2 + (p.cx / CW) * PW,
          y: topo - (p.cy / (CH * l.u)) * h,
          on: p.on,
          pisca: p.pisca,
          fase: Math.random() * 10,
          vel: 0.6 + Math.random() * 1.4,
        });
      }
      topo -= h;
    }
    return { unidades, leds, nParafusos };
  }, [gl]);

  // Cabos de rede: saem do switch, andam rente à borda, descem pela calha da direita e entram nos servidores.
  const cabos = useMemo(() => {
    const sw = unidades[2];
    const alvos = [unidades[4], unidades[5], unidades[6]];
    const cores = ['#3d5a80', '#5b6470', '#3d5a80'];
    return alvos.map((alvo, i) => {
      const xs = -PW / 2 + 0.34 + i * 0.1;
      const ys = sw.y - 0.04;
      const rx = PW / 2 - 0.03 - i * 0.045;
      const z = FZ + 0.045 + i * 0.022;
      const yh = sw.y - U / 2 + 0.035 + i * 0.012;
      const yt = alvo.y + 0.03;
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

  // Posição fixa dos LEDs e dos parafusos das orelhas.
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    leds.forEach((l, i) => {
      m.makeTranslation(l.x, l.y, FZ - 0.008);
      ledsRef.current?.setMatrixAt(i, m);
      ledsRef.current?.setColorAt(i, c.set(l.on ? LED_ON : LED_OFF));
    });
    if (ledsRef.current) {
      ledsRef.current.instanceMatrix.needsUpdate = true;
      if (ledsRef.current.instanceColor) ledsRef.current.instanceColor.needsUpdate = true;
    }
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
    let k = 0;
    for (const un of unidades) {
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
        m.compose(new THREE.Vector3(sx * (W / 2 - 0.045), un.y + sy * (un.h / 2 - 0.05), FZ + 0.004), q, new THREE.Vector3(1, 1, 1));
        parafusos.current?.setMatrixAt(k++, m);
      }
    }
    if (parafusos.current) parafusos.current.instanceMatrix.needsUpdate = true;
  }, [leds, unidades]);

  const tmp = useMemo(() => new THREE.Color(), []);
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    const g = grupo.current;
    if (g) {
      const sy = typeof window !== 'undefined' ? window.scrollY : 0;
      const alvoY = -0.62 + pointer.current.x * 0.45 + Math.sin(t * 0.3) * 0.06 + sy * 0.0032;
      const alvoX = 0.08 - pointer.current.y * 0.14;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, alvoY, 3.2, dt);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, alvoX, 3.2, dt);
      g.position.y = THREE.MathUtils.damp(g.position.y, sy * 0.0012, 3, dt);
    }
    const l = ledsRef.current;
    if (l) {
      leds.forEach((p, i) => {
        // Só alguns LEDs piscam, devagar, como atividade de rede.
        const ativo = !p.pisca || Math.sin(t * p.vel + p.fase) > -0.3;
        l.setColorAt(i, tmp.set(p.on && ativo ? LED_ON : LED_OFF));
      });
      if (l.instanceColor) l.instanceColor.needsUpdate = true;
    }
  });

  const fosco = { roughness: 0.6, metalness: 0.12 } as const;

  return (
    <group ref={grupo} rotation={[0.08, -0.62, 0]}>
      {/* trilhos nos quatro cantos */}
      {[-1, 1].flatMap((sx) => [-1, 1].map((sz) => (
        <mesh key={`${sx}${sz}`} position={[sx * (W / 2), 0, sz * (D / 2 - 0.03)]}>
          <boxGeometry args={[0.07, H + 0.1, 0.07]} />
          <meshStandardMaterial color="#5c626a" {...fosco} />
        </mesh>
      )))}
      {/* tampa e base */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, s * (H / 2 + 0.07), 0]}>
          <boxGeometry args={[W + 0.2, 0.08, D + 0.14]} />
          <meshStandardMaterial color="#1d2024" roughness={0.45} metalness={0.3} />
        </mesh>
      ))}
      {/* painéis laterais e fundo */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W / 2 + 0.06), 0, 0]}>
          <boxGeometry args={[0.03, H + 0.1, D + 0.06]} />
          <meshStandardMaterial color="#23262b" {...fosco} />
        </mesh>
      ))}
      <mesh position={[0, 0, -D / 2 - 0.02]}>
        <boxGeometry args={[W + 0.14, H + 0.1, 0.03]} />
        <meshStandardMaterial color="#1a1c20" {...fosco} />
      </mesh>

      {/* unidades */}
      {unidades.map((un, i) => (
        <group key={i} position={[0, un.y, 0]}>
          <mesh position={[0, 0, FZ - 0.05]}>
            <boxGeometry args={[PW, un.h - 0.025, 0.06]} />
            <meshStandardMaterial color={FACE[un.kind]} {...fosco} />
          </mesh>
          <mesh position={[0, 0, FZ - 0.019]}>
            <planeGeometry args={[PW, un.h - 0.025]} />
            <meshStandardMaterial map={un.tex} roughness={0.55} metalness={0.1} />
          </mesh>
          {/* orelhas de fixação */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * (W / 2 - 0.045), 0, FZ - 0.018]}>
              <boxGeometry args={[0.09, un.h - 0.02, 0.012]} />
              <meshStandardMaterial color={EAR[un.kind]} {...fosco} />
            </mesh>
          ))}
          {un.kind !== 'blank' && un.kind !== 'org' && (
            <mesh position={[0, 0, FZ - 0.08 - (D - 0.5) / 2]}>
              <boxGeometry args={[W - 0.3, un.h - 0.06, D - 0.5]} />
              <meshStandardMaterial color={un.kind === 'switch' ? '#767c84' : '#15171a'} {...fosco} />
            </mesh>
          )}
        </group>
      ))}

      {/* parafusos */}
      <instancedMesh ref={parafusos} args={[undefined, undefined, nParafusos]} frustumCulled={false}>
        <cylinderGeometry args={[0.015, 0.015, 0.006, 12]} />
        <meshStandardMaterial color="#202327" roughness={0.5} metalness={0.5} />
      </instancedMesh>

      {/* LEDs de status */}
      <instancedMesh ref={ledsRef} args={[undefined, undefined, leds.length]} frustumCulled={false}>
        <planeGeometry args={[0.022, 0.014]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      {/* cabos de rede */}
      {cabos.map((c, i) => (
        <mesh key={i}>
          <tubeGeometry args={[c.curva, 140, 0.009, 8, false]} />
          <meshStandardMaterial color={c.cor} roughness={0.6} metalness={0.05} />
        </mesh>
      ))}

      {/* sombra no chão */}
      <mesh position={[0, -H / 2 - 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.2, 4.2]} />
        <meshBasicMaterial map={sombra} transparent depthWrite={false} />
      </mesh>
    </group>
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
      {/* luz branca de estúdio, sem cores decorativas */}
      <ambientLight intensity={1.3} color="#ffffff" />
      <hemisphereLight args={['#ffffff', '#59606a', 1.8]} />
      <directionalLight position={[3, 5, 6]} intensity={2.6} color="#ffffff" />
      <directionalLight position={[-4, 1.5, 3]} intensity={1.2} color="#ffffff" />
      <Rack pointer={pointer} />
    </Canvas>
  );
}
