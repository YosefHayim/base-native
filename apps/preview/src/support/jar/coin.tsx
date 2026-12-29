import { COIN_RADIUS, type CoinPose } from './coin-flight'

interface CoinProps {
  pose: CoinPose
}

const THICKNESS = 5
const RIM = 2.6

// A gold coin with a small cup on it. Lying down it shows its edge.
export function Coin({ pose }: CoinProps) {
  const { x, y, degrees, faceHeight } = pose
  const edge = (1 - faceHeight) * THICKNESS
  const radiusDown = COIN_RADIUS * faceHeight

  return (
    <g transform={`translate(${x} ${y}) rotate(${degrees})`}>
      <path
        className="coin-edge"
        d={`M${-COIN_RADIUS} 0V${edge}A${COIN_RADIUS} ${radiusDown} 0 0 0 ${COIN_RADIUS} ${edge}V0Z`}
      />
      <g transform={`scale(1 ${faceHeight})`}>
        <circle className="coin-face" fill="url(#jar-gold)" r={COIN_RADIUS} />
        <circle fill="url(#jar-gold-inside)" r={COIN_RADIUS - RIM} />
        <path className="coin-sign-light" d={CUP_SIGN} />
        <path className="coin-sign" d={CUP_SIGN} />
      </g>
    </g>
  )
}

const CUP_SIGN =
  'M-6.5 -2.5H3.5V2A3.5 3.5 0 0 1 0 5.5H-3A3.5 3.5 0 0 1 -6.5 2ZM3.5 -1.5H4.5A2.4 2.4 0 0 1 4.5 3.3H3.5M-3.4 -7V-5M0.4 -7V-5'

export function CoinPaints() {
  return (
    <defs>
      <linearGradient id="jar-gold" x1="0.15" x2="0.85" y1="0.05" y2="0.95">
        <stop offset="0" stopColor="#fff1bd" />
        <stop offset="0.45" stopColor="#edb84a" />
        <stop offset="1" stopColor="#b97a1c" />
      </linearGradient>
      <linearGradient
        id="jar-gold-inside"
        x1="0.15"
        x2="0.85"
        y1="0.05"
        y2="0.95"
      >
        <stop offset="0" stopColor="#dea336" />
        <stop offset="0.5" stopColor="#f0c05a" />
        <stop offset="1" stopColor="#fbdc8c" />
      </linearGradient>
    </defs>
  )
}
