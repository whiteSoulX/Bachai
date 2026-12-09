import type { SVGProps } from 'react'
import type { ModeId } from '../data/cities'

type P = SVGProps<SVGSVGElement>

const base = (props: P) => ({
  width: 24,
  height: 24,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...props,
})

export const BusIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="3" width="16" height="15" rx="3" />
    <path d="M4 11h16M8 18v2M16 18v2" />
    <circle cx="8" cy="14.5" r="1" />
    <circle cx="16" cy="14.5" r="1" />
  </svg>
)

export const TrainIcon = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="3" width="14" height="14" rx="4" />
    <path d="M5 10h14M9 21l2-4M15 21l-2-4" />
    <circle cx="9" cy="13.5" r="1" />
    <circle cx="15" cy="13.5" r="1" />
  </svg>
)

export const PlaneIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M21 15.5v-2l-8-5V4a1.5 1.5 0 0 0-3 0v4.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-4.5z" transform="translate(0.5 0)" />
  </svg>
)

export const BoatIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 15h18l-2.5 4.5h-13zM6 15V9h12v6M9 9V5h6v4" />
    <path d="M2 21.5c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1" />
  </svg>
)

export const PlateIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="8" />
    <circle cx="12" cy="12" r="4.5" />
  </svg>
)

export const HomeIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5" />
  </svg>
)

export const RouteIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="6" cy="18" r="2.2" />
    <circle cx="18" cy="6" r="2.2" />
    <path d="M8 18h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7" />
  </svg>
)

export const BookmarkIcon = ({ filled, ...p }: P & { filled?: boolean }) => (
  <svg {...base(p)}>
    <path d="M6 3.5h12V21l-6-4-6 4z" fill={filled ? 'currentColor' : 'none'} />
  </svg>
)

export const InfoIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v6M12 7.5v.5" />
  </svg>
)

export const ShareIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="6" r="2.5" />
    <circle cx="18" cy="18" r="2.5" />
    <path d="m8.2 10.8 7.6-3.6M8.2 13.2l7.6 3.6" />
  </svg>
)

export const HideIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4.5 9.5 6-.5.8-1.6 2.3-3.2 3.6M6.3 7.8C4.4 9.1 3.1 10.9 2.5 12c1 1.5 4.5 6 9.5 6 1.5 0 2.9-.4 4.1-1" />
  </svg>
)

export const PinIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z" />
    <circle cx="12" cy="10" r="2.3" />
  </svg>
)

export const PhoneIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M5 3.5h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.6 6.6l1.4-2.3 4.5 1.8V19a1.5 1.5 0 0 1-1.6 1.5A16.5 16.5 0 0 1 3.5 5.1 1.5 1.5 0 0 1 5 3.5z" />
  </svg>
)

export function ModeIcon({ mode, ...p }: P & { mode: ModeId }) {
  if (mode.startsWith('bus')) return <BusIcon {...p} />
  if (mode.startsWith('train')) return <TrainIcon {...p} />
  if (mode === 'flight') return <PlaneIcon {...p} />
  return <BoatIcon {...p} />
}

export const WalkIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="13" cy="4.5" r="1.8" />
    <path d="M10 21l2.2-6.5L15 17v4M12.2 14.5 13 9l-3 1.5-1.5 3M13 9l2 3 3 1" />
  </svg>
)

export const RickshawIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="5.5" cy="17.5" r="3" />
    <circle cx="18.5" cy="17.5" r="3" />
    <path d="M5.5 17.5 9 10h6l3.5 7.5M9 10V6.5a4 4 0 0 1 8 0V10M12 17.5h3" />
  </svg>
)

export const CngIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 16V9.5A5.5 5.5 0 0 1 9.5 4H14a6 6 0 0 1 6 6v6z" />
    <path d="M4 11h16M11 4v12" />
    <circle cx="7" cy="18.5" r="2" />
    <circle cx="17" cy="18.5" r="2" />
  </svg>
)

export const MotoIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="5" cy="16.5" r="3" />
    <circle cx="19" cy="16.5" r="3" />
    <path d="M5 16.5h4l3-5h4l3 5M14 6.5h2.5l1.5 5M9 11.5h4" />
  </svg>
)

export const CarIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 16.5V12l2-5h13l2 5v4.5z" />
    <path d="M3.5 12h17" />
    <circle cx="7.5" cy="16.5" r="2" />
    <circle cx="16.5" cy="16.5" r="2" />
  </svg>
)

export const SwapIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3" />
  </svg>
)

export function CityModeIcon({ mode, ...p }: P & { mode: 'walk' | 'rickshaw' | 'cng' | 'bike' | 'car' | 'bus' | 'metro' }) {
  switch (mode) {
    case 'walk':
      return <WalkIcon {...p} />
    case 'rickshaw':
      return <RickshawIcon {...p} />
    case 'cng':
      return <CngIcon {...p} />
    case 'bike':
      return <MotoIcon {...p} />
    case 'car':
      return <CarIcon {...p} />
    case 'bus':
      return <BusIcon {...p} />
    case 'metro':
      return <TrainIcon {...p} />
  }
}

export const TagIcon = (p: P) => (
  <svg {...base(p)}>
    <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.5 1.5 0 0 1 0 2.1l-6.2 6.2a1.5 1.5 0 0 1-2.1 0z" />
    <circle cx="8" cy="8" r="1.5" />
  </svg>
)

export const LocateIcon = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3" />
  </svg>
)
