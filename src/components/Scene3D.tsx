import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, Sparkles, useTexture } from '@react-three/drei'
import * as THREE from 'three'

// Scroll-driven state. GSAP (ScrollTrigger) mutates it, the render loop reads it every frame.
export const S = {
  x: 0, y: 0, ym: -0.3, rx: 0, ry: 0, rz: 0, s: 1, intro: 1, // pack pose (ym = mobile y offset, intro = loader entrance 0-1)
  drag: 0, spin: 0,                            // user drag + ingredient-stage spin
  bites: 0, helix: 0, rain: 0, bvis: 0.7,      // floating bites: radius, helix blend, rain blend, visibility
  mx: 0, my: 0,                                // normalised mouse
}

const damp = THREE.MathUtils.damp

function Pack() {
  const g = useRef<THREE.Group>(null!)
  const [front, back] = useTexture(['/assets/nibblo_front.png', '/assets/nibblo_back.png'])
  const { viewport } = useThree()
  useFrame(({ clock }, dt) => {
    const mob = viewport.width < 5, p = g.current, t = clock.elapsedTime
    p.position.x = damp(p.position.x, mob ? 0 : S.x * viewport.width * 0.24, 4, dt)
    p.position.y = damp(p.position.y, S.y + (mob ? S.ym : 0), 4, dt) + Math.sin(t * 1.4) * 0.003
    p.rotation.y = damp(p.rotation.y, S.ry + S.drag + S.spin + S.mx * 0.4 + (S.intro - 1) * Math.PI * 2, 5, dt)
    p.rotation.x = damp(p.rotation.x, S.rx - S.my * 0.25, 5, dt)
    p.rotation.z = damp(p.rotation.z, S.rz + Math.sin(t * 0.8) * 0.03, 4, dt)
    p.scale.setScalar(Math.max(S.s * S.intro, 0.001) * (mob ? 0.62 : 1))
  })
  return (
    <group ref={g}>
      <mesh position-z={0.012}><planeGeometry args={[2.22, 3.2]} /><meshBasicMaterial map={front} transparent alphaTest={0.4} toneMapped={false} /></mesh>
      <mesh position-z={-0.012} rotation-y={Math.PI}><planeGeometry args={[2.22, 3.2]} /><meshBasicMaterial map={back} transparent alphaTest={0.4} toneMapped={false} /></mesh>
    </group>
  )
}

const N = 26
// Lumpy chocolate bites that can orbit the pack, wind into a helix, or rain down.
function Bites() {
  const refs = useRef<THREE.Mesh[]>([])
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(0.26, 3), p = g.attributes.position, v = new THREE.Vector3()
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i)
      v.multiplyScalar(1 + 0.14 * Math.sin(v.x * 19) * Math.sin(v.y * 17 + v.z * 11))
      p.setXYZ(i, v.x, v.y, v.z)
    }
    g.computeVertexNormals()
    return g
  }, [])
  const seeds = useMemo(() => Array.from({ length: N }, (_, i) => ({
    a: (i / N) * Math.PI * 2, r: 1.6 + Math.random() * 0.8, y: (Math.random() - 0.5) * 3.4,
    sp: 0.15 + Math.random() * 0.3, sc: 0.5 + Math.random() * 0.8, xr: Math.random() * 2 - 1, y0: Math.random() * 9,
  })), [])
  const L = THREE.MathUtils.lerp
  useFrame(({ clock, viewport }) => {
    const t = clock.elapsedTime, k = Math.min(1, viewport.width / 7.5)
    refs.current.forEach((m, i) => {
      const s = seeds[i], R = s.r * (0.55 + S.bites * 1.2), a = s.a + t * s.sp * (0.5 + S.bites)
      const ox = Math.cos(a) * R * 1.7 * k, oy = s.y * (0.5 + S.bites * 0.5) + Math.sin(a * 2) * 0.3, oz = Math.sin(a) * R * 0.7 - 0.4
      const ha = i * 0.7 + t * 0.5, hx = Math.cos(ha) * 2.3 * k, hy = (i / N - 0.5) * 6, hz = Math.sin(ha) * 2.3
      const rx = s.xr * viewport.width * 0.48, ry = 4.5 - ((s.y0 + t * (0.8 + s.sp * 3)) % 9)
      const x = L(L(ox, hx, S.helix), rx, S.rain), y = L(L(oy, hy, S.helix), ry, S.rain), z = L(L(oz, hz, S.helix), oz * 0.5, S.rain)
      m.position.set(x, y, z)
      m.rotation.set(t * s.sp * 2, t * s.sp, 0)
      m.scale.setScalar(s.sc * (0.5 + S.bites * 0.4) * S.bvis)
    })
  })
  return <>{seeds.map((_, i) => (
    <mesh key={i} ref={(el) => { if (el) refs.current[i] = el }} geometry={geo}>
      <meshStandardMaterial color="#4a2314" roughness={0.3} metalness={0.2} envMapIntensity={1.3} />
    </mesh>
  ))}</>
}

export default function Scene3D() {
  return (
    <div className="canvas-wrap" aria-hidden>
      <Canvas camera={{ position: [0, 0, 6], fov: 40 }} dpr={[1, 1.75]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[3, 4, 5]} intensity={2} color="#ffd9a8" />
        {/* Lightformers = offline studio reflections for the glossy chocolate (no HDR download) */}
        <Environment resolution={256}>
          <Lightformer form="rect" intensity={5} position={[0, 5, -3]} scale={[12, 3, 1]} />
          <Lightformer form="rect" intensity={3} color="#ffb347" position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 5, 1]} />
          <Lightformer form="ring" intensity={4} position={[4, 2, 3]} scale={4} />
        </Environment>
        <Pack /><Bites />
        <Sparkles count={90} scale={[10, 7, 4]} size={3} speed={0.4} color="#ffb347" opacity={0.8} />
      </Canvas>
    </div>
  )
}
