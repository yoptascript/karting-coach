import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useFrame } from '@react-three/fiber'
import type { Track, Mode, Units, CornerCoaching } from '@/types/domain'
import type { LapPlayback } from '@/hooks/useLapPlayback'
import { buildTrackCurve, uAt, type TrackCurve } from '@/lib/trackCurve'
import { KART_PARAMS } from '@/lib/kartParams'
import { toDisplaySpeed, speedUnitLabel } from '@/lib/format'

// ---- theme palette read from the active CSS theme ----
interface Palette {
  sky: THREE.Color
  ground: THREE.Color
  road: THREE.Color
  line: THREE.Color
  kart: THREE.Color
  apexEarly: THREE.Color
  apexLate: THREE.Color
  apexGeo: THREE.Color
  brake: THREE.Color
}

function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement)
  const col = (name: string, fallback: string) => {
    const v = css.getPropertyValue(name).trim()
    try {
      return new THREE.Color(v || fallback)
    } catch {
      return new THREE.Color(fallback)
    }
  }
  return {
    sky: col('--color-bg', '#0b1322'),
    ground: col('--color-surface', '#111d31'),
    road: col('--color-surface-2', '#18273f'),
    line: col('--color-line-strong', '#41597f'),
    kart: col('--color-accent', '#ff5a4d'),
    apexEarly: col('--color-apex-early', '#5cc6ff'),
    apexLate: col('--color-apex-late', '#ffc24d'),
    apexGeo: col('--color-apex-geometric', '#9db2d2'),
    brake: col('--color-brake', '#ff6052'),
  }
}

function luminance(c: THREE.Color): number {
  return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b
}

// ---- road texture: asphalt base + edge lines + dashed centerline ----
const TILE_M = 14 // one stripe cycle = 14 m

function makeRoadTexture(road: THREE.Color, line: THREE.Color): THREE.CanvasTexture {
  const W = 128
  const H = 128
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  ctx.fillStyle = `#${road.getHexString()}`
  ctx.fillRect(0, 0, W, H)
  const lineHex = `#${line.getHexString()}`
  ctx.fillStyle = lineHex
  // edge lines (kept at the road edges via ClampToEdge on U)
  ctx.fillRect(0, 0, Math.round(W * 0.05), H)
  ctx.fillRect(W - Math.round(W * 0.05), 0, Math.round(W * 0.05), H)
  // dashed centerline (one dash per tile)
  ctx.fillRect(Math.round(W * 0.47), Math.round(H * 0.12), Math.round(W * 0.06), Math.round(H * 0.5))
  const tex = new THREE.CanvasTexture(cv)
  tex.wrapS = THREE.ClampToEdgeWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

// ---- flat road ribbon from the centerline curve ----
function buildRoadGeometry(tc: TrackCurve): THREE.BufferGeometry {
  const N = Math.max(200, Math.min(900, Math.round(tc.length / 2)))
  const half = tc.roadWidth / 2
  const up = new THREE.Vector3(0, 1, 0)
  const p = new THREE.Vector3()
  const tan = new THREE.Vector3()
  const side = new THREE.Vector3()
  const pos: number[] = []
  const uv: number[] = []
  const idx: number[] = []
  for (let i = 0; i <= N; i++) {
    const u = i / N
    tc.curve.getPointAt(u, p)
    tc.curve.getTangentAt(u, tan).normalize()
    side.crossVectors(tan, up).normalize()
    const vy = (u * tc.length) / TILE_M
    pos.push(p.x - side.x * half, 0, p.z - side.z * half)
    pos.push(p.x + side.x * half, 0, p.z + side.z * half)
    uv.push(0, vy, 1, vy)
    if (i < N) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function KartModel({ color }: { color: THREE.Color }) {
  return (
    <group>
      <mesh position={[0, 0.26, 0]} castShadow>
        <boxGeometry args={[0.92, 0.26, 1.7]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.2, 0.92]}>
        <boxGeometry args={[0.5, 0.16, 0.5]} />
        <meshStandardMaterial color={color} metalness={0.2} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.5, -0.18]}>
        <boxGeometry args={[0.46, 0.42, 0.5]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.7} />
      </mesh>
      {[
        [-0.52, 0.62],
        [0.52, 0.62],
        [-0.52, -0.62],
        [0.52, -0.62],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.22, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.22, 0.22, 0.2, 16]} />
          <meshStandardMaterial color="#111111" roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function Markers({
  tc,
  coaching,
  pal,
}: {
  tc: TrackCurve
  coaching: CornerCoaching[]
  pal: Palette
}) {
  const items = useMemo(() => {
    return coaching.map((co) => {
      const bp = new THREE.Vector3()
      const bt = new THREE.Vector3()
      tc.curve.getPointAt(uAt(tc, co.brakingPoint), bp)
      tc.curve.getTangentAt(uAt(tc, co.brakingPoint), bt).normalize()
      const ap = new THREE.Vector3()
      tc.curve.getPointAt(uAt(tc, co.apex), ap)
      const apexColor =
        co.apexType === 'early' ? pal.apexEarly : co.apexType === 'late' ? pal.apexLate : pal.apexGeo
      return {
        id: co.cornerId,
        brakePos: [bp.x, 0.04, bp.z] as [number, number, number],
        brakeRot: Math.atan2(bt.x, bt.z),
        apexPos: [ap.x, 0.6, ap.z] as [number, number, number],
        apexColor,
        w: tc.roadWidth,
      }
    })
  }, [tc, coaching, pal])

  return (
    <group>
      {items.map((m) => (
        <group key={m.id}>
          {/* braking line painted across the road */}
          <mesh position={m.brakePos} rotation={[0, m.brakeRot, 0]}>
            <boxGeometry args={[m.w * 0.98, 0.06, 1]} />
            <meshStandardMaterial
              color={pal.brake}
              emissive={pal.brake}
              emissiveIntensity={0.4}
              roughness={0.6}
            />
          </mesh>
          {/* apex pylon */}
          <mesh position={m.apexPos}>
            <coneGeometry args={[0.4, 1.2, 14]} />
            <meshStandardMaterial
              color={m.apexColor}
              emissive={m.apexColor}
              emissiveIntensity={0.35}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// reusable scratch vectors (single POV instance at a time)
const _p = new THREE.Vector3()
const _t = new THREE.Vector3()
const _look = new THREE.Vector3()
const _cam = new THREE.Vector3()

function DriveRig({
  tc,
  playback,
  vmax,
  kartColor,
  reducedMotion,
}: {
  tc: TrackCurve
  playback: LapPlayback
  vmax: number
  kartColor: THREE.Color
  reducedMotion: boolean
}) {
  const kart = useRef<THREE.Group>(null)

  useFrame((state, delta) => {
    const f = playback.getFrame()
    const u = uAt(tc, f.d)
    tc.curve.getPointAt(u, _p)
    tc.curve.getTangentAt(u, _t).normalize()
    const speedNorm = Math.max(0, Math.min(1, f.sample.speed / vmax))

    if (kart.current) {
      kart.current.position.set(_p.x, 0, _p.z)
      kart.current.rotation.y = Math.atan2(_t.x, _t.z)
    }

    // chase camera: behind + above, creeping forward under braking (weight transfer)
    const back = 7.5 - (f.sample.brake / 100) * 1.6
    const height = 3.1
    _cam.set(_p.x - _t.x * back, height, _p.z - _t.z * back)
    tc.curve.getPointAt(uAt(tc, f.d + 16), _look)
    _look.y = 0.8

    const cam = state.camera as THREE.PerspectiveCamera
    const k = 1 - Math.pow(0.0008, delta)
    cam.position.lerp(_cam, k)
    // Skip the speed-linked bob + FOV zoom when the user prefers reduced motion.
    if (!reducedMotion) {
      cam.position.y += Math.sin(state.clock.elapsedTime * 7) * 0.04 * speedNorm
    }
    cam.lookAt(_look)

    const targetFov = reducedMotion ? 64 : 58 + 26 * speedNorm
    cam.fov += (targetFov - cam.fov) * Math.min(1, delta * 3)
    cam.updateProjectionMatrix()
  })

  return (
    <group ref={kart}>
      <KartModel color={kartColor} />
    </group>
  )
}

function Hud({
  playback,
  coaching,
  mode,
  units,
  lapLengthM,
}: {
  playback: LapPlayback
  coaching: CornerCoaching[]
  mode: Mode
  units: Units
  lapLengthM: number
}) {
  const speedRef = useRef<HTMLSpanElement>(null)
  const gearRef = useRef<HTMLSpanElement>(null)
  const thrRef = useRef<HTMLDivElement>(null)
  const brkRef = useRef<HTMLDivElement>(null)
  const cornerRef = useRef<HTMLSpanElement>(null)
  const cueRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const write = (d: number, s: { speed: number; throttle: number; brake: number; gear: number }) => {
      if (speedRef.current) speedRef.current.textContent = String(Math.round(toDisplaySpeed(s.speed, units)))
      if (gearRef.current) gearRef.current.textContent = s.gear > 0 ? String(s.gear) : '–'
      if (thrRef.current) thrRef.current.style.width = `${Math.round(s.throttle)}%`
      if (brkRef.current) brkRef.current.style.width = `${Math.round(s.brake)}%`

      let active: CornerCoaching | null = null
      for (const co of coaching) {
        if (d >= co.brakingPoint && d <= co.trackOut) {
          active = co
          break
        }
      }
      let label = ''
      let braking = false
      if (active) {
        label = active.name
        braking = d >= active.brakingPoint && d <= active.apex
      } else {
        let best: CornerCoaching | null = null
        let gap = Infinity
        for (const co of coaching) {
          let g = co.brakingPoint - d
          if (g < 0) g += lapLengthM
          if (g < gap) {
            gap = g
            best = co
          }
        }
        if (best) label = `Next: ${best.name}  ${Math.round(gap)} m`
      }
      if (cornerRef.current) cornerRef.current.textContent = label
      if (cueRef.current) cueRef.current.style.opacity = braking ? '1' : '0'
    }
    const f0 = playback.getFrame()
    write(f0.d, f0.sample)
    return playback.subscribe((f) => write(f.d, f.sample))
  }, [playback, coaching, units, lapLengthM])

  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {/* big BRAKE cue */}
      <div
        ref={cueRef}
        style={{ opacity: 0 }}
        className="absolute left-1/2 top-6 -translate-x-1/2 rounded-md border border-brake/60 bg-brake/20 px-4 py-1.5 font-display text-lg font-bold uppercase tracking-widest text-brake backdrop-blur transition-opacity"
      >
        Brake
      </div>

      {/* corner label */}
      <div className="absolute left-4 top-4 rounded-md border border-line bg-bg/70 px-3 py-1.5 backdrop-blur">
        <span ref={cornerRef} className="font-display text-sm text-ink" />
      </div>

      {/* speed + gear + pedals */}
      <div className="absolute bottom-4 left-4 flex items-end gap-4 rounded-lg border border-line bg-bg/70 px-4 py-3 backdrop-blur">
        <div className="flex items-baseline gap-1">
          <span ref={speedRef} className="tnum font-display text-4xl leading-none text-speed">
            0
          </span>
          <span className="text-xs text-ink-faint">{speedUnitLabel(units)}</span>
        </div>
        {mode === 'shifter' && (
          <div className="flex flex-col items-center">
            <span ref={gearRef} className="tnum font-display text-2xl leading-none text-gear">
              –
            </span>
            <span className="text-[10px] uppercase tracking-widest text-ink-faint">gear</span>
          </div>
        )}
        <div className="flex w-28 flex-col gap-1.5">
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div ref={thrRef} className="h-full bg-throttle" style={{ width: '0%' }} />
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <div ref={brkRef} className="h-full bg-brake" style={{ width: '0%' }} />
          </div>
        </div>
      </div>
    </div>
  )
}

interface PovViewProps {
  track: Track
  mode: Mode
  units: Units
  playback: LapPlayback
  coaching: CornerCoaching[]
  reducedMotion?: boolean
}

/** First-person / chase driving view of the ideal lap (lazy-loaded). */
export default function PovView({
  track,
  mode,
  units,
  playback,
  coaching,
  reducedMotion = false,
}: PovViewProps) {
  const pal = useMemo(() => readPalette(), [])
  const tc = useMemo(() => buildTrackCurve(track), [track])
  const roadGeo = useMemo(() => buildRoadGeometry(tc), [tc])
  const lineColor = useMemo(
    () => (luminance(pal.road) > 0.5 ? new THREE.Color('#1a1a1a') : new THREE.Color('#e8e8e8')),
    [pal],
  )
  const roadTex = useMemo(() => makeRoadTexture(pal.road, lineColor), [pal, lineColor])
  const vmax = KART_PARAMS[mode].vMaxStraight

  useEffect(() => {
    return () => {
      roadGeo.dispose()
      roadTex.dispose()
    }
  }, [roadGeo, roadTex])

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 2]}
        camera={{ fov: 62, near: 0.3, far: 1600, position: [0, 40, 60] }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={[pal.sky]} />
        <fog attach="fog" args={[pal.sky, 90, 950]} />
        <hemisphereLight args={[pal.sky, pal.ground, 1.1]} />
        <directionalLight position={[120, 200, 80]} intensity={1.4} />

        {/* ground */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]}>
          <planeGeometry args={[6000, 6000]} />
          <meshStandardMaterial color={pal.ground} roughness={1} />
        </mesh>

        {/* road */}
        <mesh geometry={roadGeo}>
          <meshStandardMaterial map={roadTex} roughness={0.9} />
        </mesh>

        <Markers tc={tc} coaching={coaching} pal={pal} />
        <DriveRig
          tc={tc}
          playback={playback}
          vmax={vmax}
          kartColor={pal.kart}
          reducedMotion={reducedMotion}
        />
      </Canvas>

      <Hud
        playback={playback}
        coaching={coaching}
        mode={mode}
        units={units}
        lapLengthM={track.lapLengthM}
      />
    </div>
  )
}
