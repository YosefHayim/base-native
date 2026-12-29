import { JAR_MIDDLE } from './coin-flight'

// The jar has two halves, and the coins lie between them.
export function GlassBehind() {
  return (
    <g>
      <ellipse
        className="jar-cast"
        cx={JAR_MIDDLE + 8}
        cy="190"
        rx="66"
        ry="5"
      />
      <path className="jar-back" d={JAR} />
      <ellipse className="jar-mouth" cx={JAR_MIDDLE} cy="44" rx="45" ry="9" />
      <path
        className="jar-mouth-wall"
        d="M81 44A45 9 0 0 1 171 44A47 6 0 0 0 81 44Z"
      />
    </g>
  )
}

interface GlassInFrontProps {
  label: string
}

export function GlassInFront({ label }: GlassInFrontProps) {
  return (
    <g>
      <path d={JAR} fill="url(#jar-glass)" />
      <path
        className="jar-bottom"
        d="M74 176Q126 187 178 176Q176 189 156 189H96Q76 189 74 176Z"
      />
      <path className="jar-outline" d={JAR} />

      <path
        className="jar-rim"
        d="M81 44A45 9 0 0 0 171 44V49A45 9 0 0 1 81 49Z"
      />
      <path className="jar-rim-line" d="M81 44A45 9 0 0 0 171 44" />
      <path className="jar-thread" d="M84 58A42 6 0 0 0 168 58" />

      <g transform="rotate(-2 126 108)">
        <rect
          className="jar-label"
          height="30"
          rx="4"
          width="76"
          x="88"
          y="92"
        />
        <rect
          className="jar-label-line"
          height="24"
          rx="2"
          width="70"
          x="91"
          y="95"
        />
        <text className="jar-label-word" textAnchor="middle" x="126" y="112">
          {label}
        </text>
      </g>

      <path className="jar-shine" d="M79 88V160" />
      <path className="jar-shine jar-shine-thin" d="M86 84V126" />
      <path className="jar-shine jar-shine-far" d="M174 92V166" />
    </g>
  )
}

const JAR =
  'M84 46V62C84 72 68 74 68 92V166A24 24 0 0 0 92 190H160A24 24 0 0 0 184 166V92C184 74 168 72 168 62V46'

export function GlassPaints() {
  return (
    <defs>
      <linearGradient id="jar-glass" x1="0" x2="1" y1="0" y2="0">
        <stop className="jar-glass-edge" offset="0" />
        <stop className="jar-glass-middle" offset="0.16" />
        <stop className="jar-glass-middle" offset="0.84" />
        <stop className="jar-glass-edge" offset="1" />
      </linearGradient>
    </defs>
  )
}
