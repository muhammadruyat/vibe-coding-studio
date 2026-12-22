import { useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Hero 3D "Fosil Hidup" — versi dramatis.
 * Inti fosil kaca besar dengan kulit fresnel berpendar, retakan energi
 * zamrud, denyut cahaya, 8 kartu file di 3 cincin orbit berkedalaman,
 * debu fosil dua lapis, berkas cahaya volumetrik palsu, dan klik pada
 * inti memicu gelombang cincin + ledakan partikel.
 * Semua geometri/tekstur prosedural — tanpa aset eksternal.
 * Chunk ini di-lazy-load dari HeroVisual, jadi tidak masuk bundle awal.
 */

const FILES = [
  // Cincin dalam — besar, cepat, searah jarum jam
  { name: "PRD.md", note: "kebutuhan & fitur", color: "#f5b544", radius: 2.45, speed: 0.24, phase: 0.4, y: 0.75, size: 1.18 },
  { name: "AGENTS.md", note: "aturan semua agent", color: "#34d399", radius: 2.55, speed: 0.24, phase: 3.5, y: -0.55, size: 1.12 },
  // Cincin tengah — berlawanan arah
  { name: "DESIGN.md", note: "token & arah visual", color: "#34d399", radius: 2.95, speed: -0.16, phase: 1.6, y: 1.25, size: 0.98 },
  { name: "SKILL.md", note: "skill folder-format", color: "#f5b544", radius: 3.05, speed: -0.16, phase: 4.7, y: -1.15, size: 0.95 },
  { name: "TASKS.md", note: "pecahan kerja per fase", color: "#f5b544", radius: 2.9, speed: -0.16, phase: 2.9, y: 0.1, size: 0.9 },
  // Cincin luar — kecil, lambat, memberi kedalaman
  { name: "DATABASE.md", note: "skema D1 & migrasi", color: "#34d399", radius: 3.45, speed: 0.1, phase: 0.9, y: 1.55, size: 0.78 },
  { name: "API.md", note: "kontrak & batas free tier", color: "#f5b544", radius: 3.55, speed: 0.1, phase: 3.1, y: -1.5, size: 0.78 },
  { name: "ARCHITECTURE.md", note: "keputusan stack", color: "#34d399", radius: 3.4, speed: 0.1, phase: 5.3, y: 0.35, size: 0.74 },
];

function makeCardTexture(name: string, note: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 512, 320);
  grad.addColorStop(0, "rgba(22,34,28,0.96)");
  grad.addColorStop(1, "rgba(10,16,13,0.94)");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 308, 36);
  ctx.fill();
  // Glow tepi
  ctx.shadowColor = color;
  ctx.shadowBlur = 26;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.globalAlpha = 1;
  // Titik status
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(56, 66, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.font = "bold 50px 'JetBrains Mono', monospace";
  ctx.fillText(name, 86, 84);
  ctx.fillStyle = "#a9c2b4";
  ctx.font = "34px Inter, sans-serif";
  ctx.fillText(note, 44, 152);
  ctx.fillStyle = "rgba(237,245,239,0.24)";
  ctx.beginPath();
  ctx.roundRect(44, 198, 380, 16, 8);
  ctx.roundRect(44, 240, 272, 16, 8);
  ctx.fill();
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.roundRect(44, 272, 120, 12, 6);
  ctx.fill();
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture(inner: string, outer: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.35, outer);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Kulit fresnel: tepi fosil berpendar amber→zamrud, tengah tembus pandang. */
const FRESNEL_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const FRESNEL_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float fres = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 2.4);
    vec3 amber = vec3(0.96, 0.71, 0.27);
    vec3 emerald = vec3(0.20, 0.83, 0.60);
    vec3 col = mix(emerald, amber, 0.5 + 0.5 * vNormal.y);
    float glow = fres * (1.15 + 0.35 * sin(uTime * 1.6) + uPulse * 1.6);
    gl_FragColor = vec4(col * glow, fres * 0.9);
  }
`;

type BurstRef = React.MutableRefObject<number>;

function FossilCore({ burst }: { burst: BurstRef }) {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  const innerMat = useRef<THREE.MeshStandardMaterial>(null);
  const crackMat = useRef<THREE.MeshBasicMaterial>(null);
  const glowA = useRef<THREE.Sprite>(null);
  const glowB = useRef<THREE.Sprite>(null);
  const coreLight = useRef<THREE.PointLight>(null);
  const glowTexAmber = useMemo(() => makeGlowTexture("rgba(245,181,68,0.85)", "rgba(245,181,68,0.22)"), []);
  const glowTexEmerald = useMemo(() => makeGlowTexture("rgba(52,211,153,0.7)", "rgba(52,211,153,0.16)"), []);

  const fresnelMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: FRESNEL_VERT,
        fragmentShader: FRESNEL_FRAG,
        uniforms: { uTime: { value: 0 }, uPulse: { value: 0 } },
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
      }),
    [],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const sinceBurst = t - burst.current;
    const pulse = sinceBurst < 1.4 ? Math.exp(-sinceBurst * 2.6) : 0;
    const breathe = 0.5 + 0.5 * Math.sin(t * 1.6);
    if (group.current) {
      group.current.rotation.y += delta * (0.16 + pulse * 0.9);
      group.current.rotation.x = Math.sin(t * 0.26) * 0.16;
      group.current.position.y = Math.sin(t * 0.75) * 0.11;
      const s = 1 + breathe * 0.022 + pulse * 0.07;
      group.current.scale.set(s, s, s);
    }
    if (inner.current) {
      inner.current.rotation.y -= delta * (0.3 + pulse * 1.4);
      inner.current.rotation.z += delta * 0.12;
    }
    if (innerMat.current) innerMat.current.emissiveIntensity = 1.15 + breathe * 0.75 + pulse * 2.6;
    if (crackMat.current) crackMat.current.opacity = 0.32 + breathe * 0.3 + pulse * 0.38;
    fresnelMat.uniforms.uTime.value = t;
    fresnelMat.uniforms.uPulse.value = pulse;
    if (glowA.current) {
      const s = 5.6 + breathe * 0.7 + pulse * 2.4;
      glowA.current.scale.set(s, s, 1);
      (glowA.current.material as THREE.SpriteMaterial).opacity = 0.5 + breathe * 0.16 + pulse * 0.3;
    }
    if (glowB.current) {
      const s = 3.4 + breathe * 0.5 + pulse * 1.6;
      glowB.current.scale.set(s, s, 1);
      (glowB.current.material as THREE.SpriteMaterial).opacity = 0.55 + breathe * 0.2 + pulse * 0.35;
    }
    if (coreLight.current) coreLight.current.intensity = 30 + breathe * 16 + pulse * 90;
  });

  const clock = useThree((s) => s.clock);
  const trigger = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    burst.current = clock.elapsedTime;
  };

  return (
    <group>
      {/* Halo cahaya berlapis di belakang inti */}
      <sprite ref={glowA} position={[0, 0, -1.6]}>
        <spriteMaterial map={glowTexAmber} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <sprite ref={glowB} position={[0, 0, -0.7]}>
        <spriteMaterial map={glowTexEmerald} transparent opacity={0.6} blending={THREE.AdditiveBlending} depthWrite={false} />
      </sprite>
      <pointLight ref={coreLight} position={[0, 0, 0.6]} intensity={36} color="#f5b544" distance={11} decay={1.6} />

      <group
        ref={group}
        onClick={trigger}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        {/* Kulit kaca fosil — lebih besar & dominan */}
        <mesh>
          <icosahedronGeometry args={[1.42, 1]} />
          <meshPhysicalMaterial
            color="#c9efd6"
            metalness={0.08}
            roughness={0.1}
            transparent
            opacity={0.26}
            clearcoat={1}
            clearcoatRoughness={0.12}
            flatShading
          />
        </mesh>
        {/* Kulit fresnel berpendar */}
        <mesh scale={1.045} material={fresnelMat}>
          <icosahedronGeometry args={[1.42, 2]} />
        </mesh>
        {/* Tulang rusuk amber */}
        <mesh scale={1.015}>
          <icosahedronGeometry args={[1.42, 1]} />
          <meshBasicMaterial color="#f5b544" wireframe transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
        {/* Retakan energi zamrud (detail lebih rapat) */}
        <mesh scale={0.99}>
          <icosahedronGeometry args={[1.42, 2]} />
          <meshBasicMaterial
            ref={crackMat}
            color="#34d399"
            wireframe
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
        {/* Inti amber-zamrud berdenyut */}
        <mesh ref={inner}>
          <icosahedronGeometry args={[0.8, 1]} />
          <meshStandardMaterial
            ref={innerMat}
            color="#2a1a05"
            emissive="#f59e2e"
            emissiveIntensity={1.5}
            flatShading
            roughness={0.3}
          />
        </mesh>
        <mesh scale={0.46}>
          <icosahedronGeometry args={[0.8, 0]} />
          <meshBasicMaterial color="#a7f3d0" transparent opacity={0.9} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Cincin orbit bercahaya + satelit kecil yang mengelilinginya. */
function OrbitRings() {
  const a = useRef<THREE.Group>(null);
  const b = useRef<THREE.Group>(null);
  const c = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (a.current) a.current.rotation.z += delta * 0.24;
    if (b.current) b.current.rotation.z -= delta * 0.16;
    if (c.current) c.current.rotation.z += delta * 0.1;
  });
  const ring = (radius: number, color: string, opacity: number, tube = 0.014) => (
    <mesh>
      <torusGeometry args={[radius, tube, 8, 180]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
  const satellite = (x: number, color: string, r = 0.055) => (
    <mesh position={[x, 0, 0]}>
      <sphereGeometry args={[r, 16, 16]} />
      <meshBasicMaterial color={color} transparent opacity={0.95} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
  );
  return (
    <group>
      <group rotation={[Math.PI / 2.35, 0.22, 0]}>
        <group ref={a}>
          {ring(2.5, "#34d399", 0.5)}
          {satellite(2.5, "#a7f3d0")}
          {satellite(-2.5, "#f5b544", 0.04)}
        </group>
      </group>
      <group rotation={[Math.PI / 1.85, -0.42, 0.28]}>
        <group ref={b}>
          {ring(3.0, "#f5b544", 0.42)}
          {satellite(3.0, "#fcd34d")}
        </group>
      </group>
      <group rotation={[Math.PI / 2.7, 0.55, -0.2]}>
        <group ref={c}>
          {ring(3.5, "#34d399", 0.26, 0.01)}
          {satellite(-3.5, "#a7f3d0", 0.045)}
          {satellite(3.5, "#f5b544", 0.035)}
        </group>
      </group>
    </group>
  );
}

function OrbitCard({ file }: { file: (typeof FILES)[number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(() => makeCardTexture(file.name, file.note, file.color), [file]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * file.speed + file.phase;
    const mesh = ref.current;
    if (!mesh) return;
    mesh.position.set(
      Math.cos(t) * file.radius,
      file.y + Math.sin(t * 2.3 + file.phase) * 0.17,
      Math.sin(t) * file.radius * 0.6,
    );
    mesh.lookAt(state.camera.position);
    // Kemiringan (bank) mengikuti arah orbit — terasa meluncur
    mesh.rotateZ(Math.sign(file.speed) * 0.14 + Math.sin(t * 1.7) * 0.05);
    mesh.rotateX(Math.sin(t * 2.1) * 0.08);
    const depth = (mesh.position.z + file.radius) / (2 * file.radius); // 0 belakang, 1 depan
    const s = file.size * (0.78 + depth * 0.42);
    mesh.scale.set(s, s, 1);
    if (mat.current) mat.current.opacity = 0.55 + depth * 0.45;
  });
  return (
    <mesh ref={ref}>
      <planeGeometry args={[1.34, 0.84]} />
      <meshBasicMaterial ref={mat} map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** Debu fosil dua lapis: amber besar-lambat + zamrud kecil-cepat. */
function Dust({ count, color, size, opacity, speed, spread }: {
  count: number;
  color: string;
  size: number;
  opacity: number;
  speed: number;
  spread: number;
}) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.9 + Math.pow(Math.random(), 0.7) * spread;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.78;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 0.8;
    }
    return arr;
  }, [count, spread]);
  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * speed;
    ref.current.position.y = Math.sin(state.clock.elapsedTime * 0.4) * 0.08;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={size}
        transparent
        opacity={opacity}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/** Berkas cahaya volumetrik palsu dari inti ke atas/bawah. */
function LightBeams() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.z = Math.sin(t * 0.22) * 0.1;
    ref.current.rotation.y = t * 0.05;
  });
  const beam = (flip: boolean, color: string, opacity: number) => (
    <mesh position={[0, flip ? -2.6 : 2.6, -0.4]} rotation={[0, 0, flip ? Math.PI : 0]}>
      <coneGeometry args={[1.5, 5.2, 32, 1, true]} />
      <meshBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
  return (
    <group ref={ref}>
      {beam(false, "#f5b544", 0.05)}
      {beam(true, "#34d399", 0.04)}
    </group>
  );
}

/** Gelombang cincin + ledakan partikel saat inti diklik. */
function Shockwave({ burst }: { burst: BurstRef }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const points = useRef<THREE.Points>(null);
  const COUNT = 220;
  const dirs = useMemo(() => {
    const arr = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const v = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1)
        .normalize()
        .multiplyScalar(0.6 + Math.random() * 1.5);
      arr.set([v.x, v.y, v.z], i * 3);
    }
    return arr;
  }, []);
  const positions = useMemo(() => new Float32Array(COUNT * 3), []);

  useFrame((state) => {
    const age = state.clock.elapsedTime - burst.current;
    const active = age >= 0 && age < 1.6;
    for (const [ring, delay, color] of [
      [ring1, 0, "#f5b544"],
      [ring2, 0.16, "#34d399"],
    ] as const) {
      const mesh = ring.current;
      if (!mesh) continue;
      const a = age - delay;
      const on = active && a > 0;
      mesh.visible = on;
      if (on) {
        const s = 1.5 + a * 3.4;
        mesh.scale.set(s, s, 1);
        mesh.lookAt(state.camera.position);
        (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.75 * (1 - a / 1.35));
        (mesh.material as THREE.MeshBasicMaterial).color.set(color);
      }
    }
    const pts = points.current;
    if (pts) {
      pts.visible = active;
      if (active) {
        const pos = pts.geometry.getAttribute("position") as THREE.BufferAttribute;
        const ease = 1 - Math.pow(1 - Math.min(age / 1.3, 1), 3);
        for (let i = 0; i < COUNT * 3; i++) {
          positions[i] = dirs[i] * (0.9 + ease * 2.6);
        }
        pos.array.set(positions);
        pos.needsUpdate = true;
        (pts.material as THREE.PointsMaterial).opacity = Math.max(0, 0.95 * (1 - age / 1.5));
      }
    }
  });

  return (
    <group>
      {[ring1, ring2].map((ring, i) => (
        <mesh key={i} ref={ring} visible={false}>
          <ringGeometry args={[0.96, 1, 96]} />
          <meshBasicMaterial
            color="#f5b544"
            transparent
            opacity={0}
            side={THREE.DoubleSide}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
      <points ref={points} visible={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#fcd34d"
          size={0.045}
          transparent
          opacity={0}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const { x, y } = state.pointer;
    // Parallax lebih terasa: rotasi grup + geser kamera halus
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, x * 0.34, 0.05);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -y * 0.22, 0.05);
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, x * 0.55, 0.04);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, 0.35 + y * 0.35, 0.04);
    state.camera.lookAt(0, 0, 0);
  });
  return <group ref={ref}>{children}</group>;
}

export default function FossilScene({ active }: { active: boolean }) {
  const burst = useRef(-10);
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 7.1], fov: 44 }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[4.5, 3.5, 4]} intensity={30} color="#f5b544" />
      <pointLight position={[-4.5, -2.5, 3]} intensity={22} color="#34d399" />
      <Rig>
        <LightBeams />
        <FossilCore burst={burst} />
        <OrbitRings />
        {FILES.map((f) => (
          <OrbitCard key={f.name} file={f} />
        ))}
        <Dust count={520} color="#f5b544" size={0.03} opacity={0.6} speed={0.035} spread={3.1} />
        <Dust count={420} color="#34d399" size={0.02} opacity={0.5} speed={-0.055} spread={2.5} />
        <Shockwave burst={burst} />
      </Rig>
    </Canvas>
  );
}
