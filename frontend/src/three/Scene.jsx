import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float, MeshDistortMaterial, AdaptiveDpr } from '@react-three/drei'
import * as THREE from 'three'
import { motion, reducedMotion } from '../lib/state'

const PALETTE = {
  dark: { core: '#ff2e7e', glow: '#ff7aa9', line: '#dff1f7', dust: '#9fd3e3', teal: '#2bb3c4' },
  light: { core: '#ff2e7e', glow: '#ff5c95', line: '#06222e', dust: '#0e4a5c', teal: '#0e7c8c' },
}

// One pose per page section: [x, y, scale, spin, distort]. Wide and tall screens differ.
const WIDE = [
  [2.7, 0.05, 1.15, 0.2, 0.32],
  [-3.0, 0.4, 0.8, 0.6, 0.45],
  [3.3, 1.7, 0.55, 1.0, 0.6],
  [1.4, 2.2, 0.45, 1.4, 0.25],
  [-3.4, 1.5, 0.55, 1.8, 0.4],
  [3.0, 0.2, 0.9, 2.2, 0.3],
]
const TALL = [
  [0, 1.35, 0.85, 0.2, 0.32],
  [1.5, 1.7, 0.75, 0.6, 0.45],
  [-1.5, -1.5, 0.75, 1.0, 0.6],
  [1.5, -1.9, 0.65, 1.4, 0.25],
  [-1.5, 1.6, 0.75, 1.8, 0.4],
  [1.4, -1.7, 0.8, 2.2, 0.3],
]

const lerp = (a, b, t) => a + (b - a) * t
const smooth = (t) => t * t * (3 - 2 * t)

function pose(table, section) {
  const i = Math.min(Math.floor(section), table.length - 1)
  const j = Math.min(i + 1, table.length - 1)
  const t = smooth(Math.min(Math.max(section - i, 0), 1))
  return table[i].map((v, k) => lerp(v, table[j][k], t))
}

function Core({ colors }) {
  const group = useRef()
  const shell = useRef()
  const rings = useRef()
  const mat = useRef()
  const { viewport } = useThree()

  useFrame((state, dt) => {
    const tall = viewport.aspect < 0.9
    const [x, y, s, spin, distort] = pose(tall ? TALL : WIDE, motion.section)
    const g = group.current
    const k = 1 - Math.pow(0.001, dt) // frame-rate independent easing
    g.position.x = lerp(g.position.x, x + motion.pointerX * 0.25, k)
    g.position.y = lerp(g.position.y, y + motion.pointerY * 0.2, k)
    const sc = lerp(g.scale.x, s * Math.min(1, viewport.width / 7 + 0.35), k)
    g.scale.setScalar(sc)
    g.rotation.y = lerp(g.rotation.y, spin * Math.PI + motion.pointerX * 0.4, k)
    g.rotation.x = lerp(g.rotation.x, motion.pointerY * -0.3, k)

    const t = state.clock.elapsedTime
    if (mat.current) {
      const v = Math.min(Math.abs(motion.velocity) * 0.01, 0.35)
      mat.current.distort = lerp(mat.current.distort, distort + v, k)
    }
    if (!reducedMotion) {
      shell.current.rotation.y = t * 0.12
      shell.current.rotation.z = t * 0.05
      rings.current.children.forEach((r, i) => {
        r.rotation.z = t * (0.15 + i * 0.07) * (i % 2 ? -1 : 1)
      })
    }
  })

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1, 24]} />
        <MeshDistortMaterial
          ref={mat}
          color={colors.core}
          emissive={colors.core}
          emissiveIntensity={0.18}
          roughness={0.18}
          metalness={0.35}
          distort={0.3}
          speed={reducedMotion ? 0 : 1.6}
        />
      </mesh>
      <mesh ref={shell} scale={1.42}>
        <icosahedronGeometry args={[1, 1]} />
        <meshBasicMaterial color={colors.line} wireframe transparent opacity={0.22} />
      </mesh>
      <group ref={rings}>
        {[1.85, 2.25, 2.7].map((r, i) => (
          <mesh key={r} rotation={[Math.PI / 2.3 + i * 0.35, i * 0.6, 0]}>
            <torusGeometry args={[r, i === 1 ? 0.012 : 0.006, 8, 160]} />
            <meshBasicMaterial color={i === 1 ? colors.teal : colors.line} transparent opacity={0.55 - i * 0.12} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Shards({ colors, count }) {
  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2
        return {
          pos: [Math.cos(a) * (6 + (i % 3) * 1.2), Math.sin(a * 1.7) * 3.4, -5 - (i % 4) * 1.5],
          scale: 0.14 + ((i * 37) % 10) / 40,
          kind: i % 3,
        }
      }),
    [count],
  )
  const ref = useRef()
  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.01, dt)
    ref.current.position.y = lerp(ref.current.position.y, motion.progress * 6 - 3, k)
    ref.current.rotation.z = lerp(ref.current.rotation.z, motion.progress * 1.2, k)
  })
  return (
    <group ref={ref}>
      {items.map((it, i) => (
        <Float key={i} speed={reducedMotion ? 0 : 1.2 + (i % 3) * 0.4} rotationIntensity={1.4} floatIntensity={1.2}>
          <mesh position={it.pos} scale={it.scale}>
            {it.kind === 0 && <octahedronGeometry args={[1, 0]} />}
            {it.kind === 1 && <torusGeometry args={[1, 0.35, 12, 32]} />}
            {it.kind === 2 && <boxGeometry args={[1.2, 1.2, 1.2]} />}
            <meshStandardMaterial
              color={i % 2 ? colors.teal : colors.glow}
              roughness={0.3}
              metalness={0.5}
              wireframe={it.kind === 2}
            />
          </mesh>
        </Float>
      ))}
    </group>
  )
}

function Dust({ colors, count }) {
  const ref = useRef()
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const r = 6 + Math.random() * 14
      const th = Math.random() * Math.PI * 2
      const ph = Math.acos(2 * Math.random() - 1)
      p[i * 3] = r * Math.sin(ph) * Math.cos(th)
      p[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th)
      p[i * 3 + 2] = r * Math.cos(ph) - 6
    }
    return p
  }, [count])

  useFrame((state, dt) => {
    if (reducedMotion) return
    ref.current.rotation.y += dt * 0.015 + motion.velocity * 0.00004
    ref.current.rotation.x = lerp(ref.current.rotation.x, motion.progress * 0.8, 0.05)
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={colors.dust} size={0.045} sizeAttenuation transparent opacity={0.75} depthWrite={false} />
    </points>
  )
}

function Rig() {
  // Gentle camera dolly with page progress, plus parallax.
  useFrame((state, dt) => {
    const k = 1 - Math.pow(0.02, dt)
    const cam = state.camera
    cam.position.x = lerp(cam.position.x, motion.pointerX * 0.35, k)
    cam.position.y = lerp(cam.position.y, motion.pointerY * 0.25, k)
    cam.position.z = lerp(cam.position.z, 7 - Math.sin(motion.progress * Math.PI) * 0.9, k)
    cam.lookAt(0, 0, 0)
  })
  return null
}

export default function Scene({ theme, mobile, onReady }) {
  const colors = PALETTE[theme] || PALETTE.dark
  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 45 }}
        dpr={[1, mobile ? 1.5 : 2]}
        gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          onReady?.()
        }}
      >
        <AdaptiveDpr pixelated={false} />
        <ambientLight intensity={theme === 'light' ? 0.9 : 0.45} />
        <directionalLight position={[4, 5, 6]} intensity={2.2} color="#ffffff" />
        <pointLight position={[-5, -2, 3]} intensity={30} color={colors.teal} />
        <pointLight position={[3, -4, -2]} intensity={18} color={colors.glow} />
        <Core colors={colors} />
        <Shards colors={colors} count={mobile ? 6 : 12} />
        <Dust colors={colors} count={mobile ? 700 : 1800} />
        <Rig />
      </Canvas>
    </div>
  )
}
