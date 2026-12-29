import type { MilkRing } from './milk-pour'

interface CoffeeCupProps {
  rings: readonly MilkRing[]
}

// The light falls from the upper left, so every edge there is bright.
export function CoffeeCup({ rings }: CoffeeCupProps) {
  return (
    <g>
      <ellipse className="latte-cast" cx="10" cy="24" rx="98" ry="92" />

      <circle fill="url(#latte-saucer)" r="100" />
      <circle className="latte-saucer-edge" r="99.25" />
      <circle className="latte-saucer-well" r="82" />

      <ellipse className="latte-cup-cast" cx="9" cy="14" rx="76" ry="74" />

      <g transform="rotate(38)">
        <path className="latte-handle-side" d={HANDLE_SIDE} />
        <path d={HANDLE} fill="url(#latte-handle)" />
      </g>

      <circle fill="url(#latte-rim)" r="73" />
      <circle fill="url(#latte-inside)" r="68.5" />

      <g clipPath="url(#latte-surface)">
        <circle fill="url(#latte-coffee)" r="63" />
        <path className="latte-shine" d="M-50 -8A51 51 0 0 1 -18 -47" />
        <g className="latte-milk">
          {rings.map(function showRing(ring, ringNumber) {
            return (
              <path
                className={`latte-ring-${ring.color}`}
                d={ring.outline}
                // biome-ignore lint/suspicious/noArrayIndexKey: the rings never change their order
                key={ringNumber}
              />
            )
          })}
        </g>
        <circle className="latte-crema" r="62" />
        <circle fill="url(#latte-wall-shade)" r="63" />
      </g>
    </g>
  )
}

const HANDLE = 'M62 -10H102A10 10 0 0 1 102 10H62Z'
const HANDLE_SIDE = 'M62 -7H104A10 10 0 0 1 104 14H62Z'

export function CupPaints() {
  return (
    <defs>
      <clipPath id="latte-surface">
        <circle r="63" />
      </clipPath>
      <radialGradient cx="0.42" cy="0.36" id="latte-saucer" r="0.68">
        <stop className="latte-china-light" offset="0" />
        <stop className="latte-china" offset="0.72" />
        <stop className="latte-china-dark" offset="1" />
      </radialGradient>
      <linearGradient id="latte-rim" x1="0.12" x2="0.88" y1="0.08" y2="0.92">
        <stop className="latte-china-light" offset="0" />
        <stop className="latte-china" offset="0.55" />
        <stop className="latte-china-dark" offset="1" />
      </linearGradient>
      <linearGradient id="latte-inside" x1="0.12" x2="0.88" y1="0.08" y2="0.92">
        <stop className="latte-china-deep" offset="0" />
        <stop className="latte-china" offset="0.7" />
        <stop className="latte-china-light" offset="1" />
      </linearGradient>
      <linearGradient id="latte-handle" x1="0" x2="0" y1="0" y2="1">
        <stop className="latte-china-light" offset="0" />
        <stop className="latte-china" offset="0.6" />
        <stop className="latte-china-dark" offset="1" />
      </linearGradient>
      <radialGradient cx="0.46" cy="0.42" id="latte-coffee" r="0.6">
        <stop offset="0" stopColor="#7a4a28" />
        <stop offset="0.68" stopColor="#68391b" />
        <stop offset="0.9" stopColor="#8a5227" />
        <stop offset="1" stopColor="#a96b36" />
      </radialGradient>
      <radialGradient cx="0.56" cy="0.58" id="latte-wall-shade" r="0.56">
        <stop offset="0.76" stopColor="#1c0c03" stopOpacity="0" />
        <stop offset="1" stopColor="#1c0c03" stopOpacity="0.5" />
      </radialGradient>
      <linearGradient id="latte-steel" x1="0" x2="1" y1="0" y2="0.25">
        <stop offset="0" stopColor="#83888f" />
        <stop offset="0.2" stopColor="#eef0f2" />
        <stop offset="0.45" stopColor="#b4b8bf" />
        <stop offset="0.7" stopColor="#f7f8f9" />
        <stop offset="1" stopColor="#8d929a" />
      </linearGradient>
      <linearGradient id="latte-steel-inside" x1="0" x2="1" y1="0.1" y2="0">
        <stop offset="0" stopColor="#c9cdd2" />
        <stop offset="0.5" stopColor="#7a7f87" />
        <stop offset="1" stopColor="#dcdfe3" />
      </linearGradient>
    </defs>
  )
}
