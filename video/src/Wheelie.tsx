import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import type { ReactNode } from 'react'
import { interpolate, useCurrentFrame } from 'remotion'
import {
  Backdrop,
  Card,
  EndCard,
  enter,
  INOUT,
  Pin,
  ramp,
  Scene,
  type SceneList,
  Sub,
  type Theme,
  ThemeProvider,
  Timeline,
  total,
  useLayout,
  usePop,
  useTheme,
  useU,
  Words,
} from './kit'

const theme: Theme = {
  bg: '#fdf1ee',
  bg2: '#ffffff',
  surface: '#ffffff',
  sunk: '#f6e7e3',
  fg: '#17171a',
  muted: '#62626b',
  line: '#efdcd7',
  accent: '#e8366b',
  accentSoft: '#fde3ea',
  warm: '#ff7a45',
  display: '"Inter Variable", sans-serif',
  sans: '"Inter Variable", sans-serif',
  mono: '"JetBrains Mono Variable", monospace',
}
const GOOD = '#1f9d63'

/* ------------------------------------------------------------ pieces */

function AppIcon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <defs>
        <linearGradient id="wg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6936b" />
          <stop offset="1" stopColor="#e8366b" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="92" height="92" rx="22" fill="url(#wg)" />
      <rect
        x="34"
        y="22"
        width="32"
        height="56"
        rx="16"
        fill="none"
        stroke="#fff"
        strokeWidth="4.5"
      />
      <path
        d="M44 62V38m-5 5 5-5 5 5"
        stroke="#fff"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M56 38v24m-5-5 5 5 5-5"
        stroke="#fff"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Mouse with a wheel that spins (stripes move) in direction `dir` (1 down, -1 up). */
function Mouse({ size, spin }: { size: number; spin: number }) {
  const t = useTheme()
  const off = (((spin % 12) + 12) % 12) - 6
  return (
    <svg width={size * 0.66} height={size} viewBox="0 0 66 100" aria-hidden>
      <rect
        x="3"
        y="3"
        width="60"
        height="94"
        rx="30"
        fill="#fff"
        stroke={t.fg}
        strokeWidth="3.5"
      />
      <path d="M33 3v34M3 37h60" stroke={t.line} strokeWidth="3" />
      <clipPath id="wheelclip">
        <rect x="27" y="14" width="12" height="20" rx="6" />
      </clipPath>
      <rect
        x="27"
        y="14"
        width="12"
        height="20"
        rx="6"
        fill={t.sunk}
        stroke={t.fg}
        strokeWidth="2.5"
      />
      <g clipPath="url(#wheelclip)">
        {[-12, -6, 0, 6, 12, 18, 24].map((y) => (
          <path key={y} d={`M28 ${24 + y + off}h10`} stroke={t.fg} strokeWidth="1.6" />
        ))}
      </g>
    </svg>
  )
}

/** Trackpad with two fingers sliding by `slide` (px in its own box). */
function Trackpad({ size, slide }: { size: number; slide: number }) {
  const t = useTheme()
  return (
    <svg width={size * 1.4} height={size} viewBox="0 0 140 100" aria-hidden>
      <rect
        x="3"
        y="3"
        width="134"
        height="94"
        rx="14"
        fill="#fff"
        stroke={t.fg}
        strokeWidth="3.5"
      />
      <circle
        cx="60"
        cy={50 + slide}
        r="8"
        fill={t.accentSoft}
        stroke={t.accent}
        strokeWidth="2.5"
      />
      <circle
        cx="80"
        cy={50 + slide}
        r="8"
        fill={t.accentSoft}
        stroke={t.accent}
        strokeWidth="2.5"
      />
    </svg>
  )
}

/** A device card: picture, name, and the way the page goes with a tick or cross. */
function Device({
  kind,
  ok,
  at,
  page,
}: {
  kind: 'mouse' | 'trackpad'
  ok: boolean
  at: number
  page: 'up' | 'down'
}) {
  const f = useCurrentFrame()
  const t = useTheme()
  const u = useU()
  const motion = Math.sin(f / 5) * 14
  return (
    <Card
      style={{
        ...enter(f, at),
        width: 400 * u,
        padding: `${40 * u}px ${30 * u}px`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 26 * u,
      }}
    >
      <div style={{ height: 200 * u, display: 'flex', alignItems: 'center' }}>
        {kind === 'mouse' ? (
          <Mouse size={190 * u} spin={f * 0.8} />
        ) : (
          <Trackpad size={150 * u} slide={motion} />
        )}
      </div>
      <div style={{ fontFamily: t.sans, fontWeight: 650, fontSize: 40 * u, color: t.fg }}>
        {kind === 'mouse' ? 'Mouse wheel' : 'Trackpad'}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14 * u,
          fontFamily: t.sans,
          fontWeight: 600,
          fontSize: 32 * u,
          color: ok ? GOOD : t.accent,
          padding: `${10 * u}px ${22 * u}px`,
          borderRadius: 999,
          background: ok ? '#e3f5ec' : t.accentSoft,
        }}
      >
        <span>{page === 'down' ? '↓' : '↑'}</span>
        <span>{ok ? 'Feels right' : 'Backwards'}</span>
      </div>
    </Card>
  )
}

function Toggle({ on, label }: { on: number; label: string }) {
  const t = useTheme()
  const u = useU()
  const w = 110 * u
  const h = 64 * u
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 24 * u }}>
      <div style={{ fontFamily: t.sans, fontSize: 38 * u, fontWeight: 550, color: t.fg }}>
        {label}
      </div>
      <div
        style={{
          width: w,
          height: h,
          borderRadius: h,
          background: interpolate(on, [0, 1], [0, 1]) > 0.5 ? '#34c759' : '#d9d9de',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 4 * u,
            left: 4 * u + on * (w - h),
            width: h - 8 * u,
            height: h - 8 * u,
            borderRadius: h,
            background: '#fff',
            boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
          }}
        />
      </div>
    </div>
  )
}

function Row({ children }: { children: ReactNode }) {
  const u = useU()
  const tall = useLayout() === 'tall'
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: tall ? 'column' : 'row',
        gap: 40 * u,
        alignItems: 'center',
      }}
    >
      {children}
    </div>
  )
}

/* ------------------------------------------------------------ scenes */

function Hello({ len }: { len: number }) {
  return (
    <Scene len={len}>
      <Words text="Reverse your mouse." size={130} accent={[2]} />
      <Words text="Keep your trackpad." size={130} accent={[2]} at={24} color={theme.muted} />
    </Scene>
  )
}

/** macOS has one switch: whichever way you set it, one device is wrong. */
function OneSwitch({ len }: { len: number }) {
  const f = useCurrentFrame()
  const u = useU()
  const on = 1 - ramp(f, 78, 92, INOUT)
  const natural = on > 0.5
  return (
    <Scene len={len} gap={44 * u}>
      <Words text="macOS has one switch." size={84} accent={[3]} at={2} />
      <div style={enter(f, 12)}>
        <Toggle on={on} label="Natural scrolling" />
      </div>
      <Row>
        <Device kind="mouse" ok={!natural} at={20} page={natural ? 'up' : 'down'} />
        <Device kind="trackpad" ok={natural} at={26} page={natural ? 'down' : 'up'} />
      </Row>
    </Scene>
  )
}

function Fix({ len }: { len: number }) {
  const f = useCurrentFrame()
  const u = useU()
  const pop = usePop(10)
  const tall = useLayout() === 'tall'
  return (
    <Scene len={len} gap={44 * u}>
      <Pin edge="top" offset={0}>
        <div
          style={{
            ...enter(f, 4),
            width: '100%',
            height: 56 * u,
            background: 'rgba(255,255,255,0.75)',
            borderBottom: `1px solid ${theme.line}`,
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 26 * u,
            paddingRight: 40 * u,
            fontFamily: theme.sans,
            fontSize: 26 * u,
            fontWeight: 600,
            color: theme.fg,
          }}
        >
          <div style={{ transform: `scale(${pop})` }}>
            <AppIcon size={38 * u} />
          </div>
          <span>Thu 10 Dec 9:41</span>
        </div>
      </Pin>
      <Words text="Wheelie fixes the mouse." size={tall ? 84 : 96} accent={[0]} at={10} />
      <Row>
        <Device kind="mouse" ok at={26} page="down" />
        <Device kind="trackpad" ok at={30} page="down" />
      </Row>
      <Sub at={46}>Mouse wheels are flipped. Trackpad scrolls stay exactly as macOS set them.</Sub>
    </Scene>
  )
}

function PerMouse({ len }: { len: number }) {
  const f = useCurrentFrame()
  const u = useU()
  const mice = [
    { name: 'MX Master 3S', sub: 'Bluetooth', on: 1 },
    { name: 'USB Optical Mouse', sub: 'USB', on: 1 - ramp(f, 62, 74, INOUT) },
    { name: 'Gaming mouse', sub: 'USB', on: 1 },
  ]
  return (
    <Scene len={len} gap={40 * u}>
      <Words text="Per mouse. Plug and play." size={90} accent={[1, 3]} at={2} />
      <Card style={{ ...enter(f, 14), width: 860 * u, padding: `${16 * u}px ${36 * u}px` }}>
        {mice.map((m, i) => (
          <div
            key={m.name}
            style={{
              ...enter(f, 20 + i * 6),
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: `${24 * u}px 0`,
              borderTop: i ? `1px solid ${theme.line}` : undefined,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: theme.sans,
                  fontSize: 38 * u,
                  fontWeight: 600,
                  color: theme.fg,
                }}
              >
                {m.name}
              </div>
              <div style={{ fontFamily: theme.sans, fontSize: 28 * u, color: theme.muted }}>
                {m.sub}
              </div>
            </div>
            <Toggle on={m.on} label="" />
          </div>
        ))}
      </Card>
    </Scene>
  )
}

function Light({ len }: { len: number }) {
  return (
    <Scene len={len}>
      <Words text="Free. Open source." size={130} accent={[0, 2]} />
      <Sub at={30}>No measurable CPU while you work. Notices when a mouse is plugged in.</Sub>
    </Scene>
  )
}

function End({ len }: { len: number }) {
  const u = useU()
  return (
    <Scene len={len}>
      <EndCard
        logo={<AppIcon size={230 * u} />}
        name="Wheelie"
        line="Free menu bar app for macOS 14 and later."
        url="github.com/atuuuuuuu/Wheelie"
      />
    </Scene>
  )
}

const SCENES: SceneList = [
  [80, Hello],
  [160, OneSwitch],
  [140, Fix],
  [120, PerMouse],
  [80, Light],
  [105, End],
]
export const DURATION = total(SCENES)

export function Wheelie() {
  return (
    <ThemeProvider value={theme}>
      <Backdrop />
      <Timeline scenes={SCENES} />
    </ThemeProvider>
  )
}
