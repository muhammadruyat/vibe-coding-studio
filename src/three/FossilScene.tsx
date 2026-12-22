import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Hero 3D "Fosil Hidup": inti fosil kaca (icosahedron berlapis) diorbit
 * kartu file. Geometri prosedural semua — tanpa model glTF eksternal.
 * Chunk ini di-lazy-load dari HeroVisual, jadi tidak masuk bundle awal.
 */

const FILES = [
  { name: "PRD.md", note: "kebutuhan & fitur", color: "#f5b544", radius: 2.35, speed: 0.16, phase: 0, y: 0.55 },
  { name: "AGENTS.md", note: "aturan semua agent", color: "#34d399", radius: 2.5, speed: 0.13, phase: 1.7, y: -0.35 },
  { name: "DESIGN.md", note: "token & arah visual", color: "#34d399", radius: 2.3, speed: 0.18, phase: 3.2, y: 0.95 },
  { name: "SKILL.md", note: "skill folder-format", color: "#f5b544", radius: 2.55, speed: 0.11, phase: 4.8, y: -0.85 },
];

function makeCardTexture(name: string, note: string, color: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "rgba(14,21,18,0.92)";
  ctx.beginPath();
  ctx.roundRect(6, 6, 500, 308, 36);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = color;
  ctx.font = "bold 52px 'JetBrains Mono', monospace";
  ctx.fillText(name, 44, 104);
  ctx.fillStyle = "#9db3a8";
  ctx.font = "34px Inter, sans-serif";
  ctx.fillText(note, 44, 162);
  ctx.fillStyle = "rgba(237,245,239,0.22)";
  ctx.beginPath();
  ctx.roundRect(44, 205, 360, 16, 8);
  ctx.roundRect(44, 245, 260, 16, 8);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function FossilCore() {
  const group = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y += delta * 0.14;
      group.current.rotation.x = Math.sin(t * 0.24) * 0.14;
      group.current.position.y = Math.sin(t * 0.7) * 0.09;
    }
    if (inner.current) inner.current.rotation.y -= delta * 0.22;
  });
  return (
    <group ref={group}>
      {/* Kulit kaca fosil */}
      <mesh>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshPhysicalMaterial
          color="#b8e6c9"
          metalness={0.1}
          roughness={0.14}
          transparent
          opacity={0.34}
          clearcoat={1}
          clearcoatRoughness={0.18}
          flatShading
        />
      </mesh>
      {/* Tulang rusuk amber */}
      <mesh scale={1.02}>
        <icosahedronGeometry args={[1.18, 1]} />
        <meshBasicMaterial color="#f5b544" wireframe transparent opacity={0.5} />
      </mesh>
      {/* Inti zamrud berdenyut */}
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.62, 1]} />
        <meshStandardMaterial color="#0c2b1e" emissive="#34d399" emissiveIntensity={0.85} flatShading roughness={0.35} />
      </mesh>
      {/* Cincin orbit */}
      <mesh rotation={[Math.PI / 2.25, 0.25, 0]}>
        <torusGeometry args={[1.78, 0.012, 8, 128]} />
        <meshBasicMaterial color="#34d399" transparent opacity={0.4} />
      </mesh>
      <mesh rotation={[Math.PI / 1.8, -0.4, 0.3]}>
        <torusGeometry args={[2.05, 0.009, 8, 128]} />
        <meshBasicMaterial color="#f5b544" transparent opacity={0.32} />
      </mesh>
    </group>
  );
}

function OrbitCard({ file }: { file: (typeof FILES)[number] }) {
  const ref = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => makeCardTexture(file.name, file.note, file.color), [file]);
  useFrame((state) => {
    const t = state.clock.elapsedTime * file.speed + file.phase;
    const mesh = ref.current;
    if (!mesh) return;
    mesh.position.set(Math.cos(t) * file.radius, file.y + Math.sin(t * 2.1) * 0.14, Math.sin(t) * file.radius * 0.62);
    mesh.lookAt(state.camera.position);
    const depth = (mesh.position.z + file.radius) / (2 * file.radius);
    const s = 0.82 + depth * 0.3;
    mesh.scale.set(s, s, 1);
  });
  return (
    <mesh ref={ref}>
      <planeGeometry args={[1.28, 0.8]} />
      <meshBasicMaterial map={texture} transparent side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

function Dust() {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const r = 2.1 + Math.random() * 2.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.cos(phi) * 0.72;
      arr[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 0.6;
    }
    return arr;
  }, []);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.025;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#f5b544" size={0.022} transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

function Rig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const { x, y } = state.pointer;
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, x * 0.22, 0.045);
    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, -y * 0.14, 0.045);
  });
  return <group ref={ref}>{children}</group>;
}

export default function FossilScene({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0.35, 6.4], fov: 42 }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <ambientLight intensity={0.55} />
      <pointLight position={[4, 3, 4]} intensity={26} color="#f5b544" />
      <pointLight position={[-4, -2, 3]} intensity={18} color="#34d399" />
      <Rig>
        <FossilCore />
        {FILES.map((f) => (
          <OrbitCard key={f.name} file={f} />
        ))}
        <Dust />
      </Rig>
    </Canvas>
  );
}
