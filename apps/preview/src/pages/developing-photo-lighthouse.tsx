import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

// "A lighthouse in the fog, seen from a boat", drawn for this page.
export function LighthousePicture() {
  const drawingId = useId()
  const skyId = `${drawingId}-sky`
  const seaId = `${drawingId}-sea`
  const glowId = `${drawingId}-glow`
  const lampId = `${drawingId}-lamp`
  const leftBeamId = `${drawingId}-left-beam`
  const rightBeamId = `${drawingId}-right-beam`
  const towerId = `${drawingId}-tower`
  const fogId = `${drawingId}-fog`
  const pathOfLightId = `${drawingId}-path-of-light`
  const deckId = `${drawingId}-deck`

  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 400 400"
      width="100%"
    >
      <Defs>
        <LinearGradient id={skyId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#3f6274" />
          <Stop offset="0.45" stopColor="#8fa8a8" />
          <Stop offset="0.8" stopColor="#e9c49b" />
          <Stop offset="1" stopColor="#f6d9ae" />
        </LinearGradient>
        <LinearGradient id={seaId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#cdbb9c" />
          <Stop offset="0.22" stopColor="#6f918f" />
          <Stop offset="0.65" stopColor="#25505c" />
          <Stop offset="1" stopColor="#0f2f3b" />
        </LinearGradient>
        <RadialGradient cx="50%" cy="50%" id={glowId} r="50%">
          <Stop offset="0" stopColor="#ffd890" stopOpacity={0.95} />
          <Stop offset="0.35" stopColor="#ffc877" stopOpacity={0.42} />
          <Stop offset="1" stopColor="#ffc070" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient cx="50%" cy="50%" id={lampId} r="50%">
          <Stop offset="0" stopColor="#fffdf0" />
          <Stop offset="0.5" stopColor="#ffe9a8" stopOpacity={0.9} />
          <Stop offset="1" stopColor="#ffd070" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={leftBeamId} x1="1" x2="0" y1="0" y2="0">
          <Stop offset="0" stopColor="#fff2c4" stopOpacity={0.78} />
          <Stop offset="0.5" stopColor="#ffe7b0" stopOpacity={0.24} />
          <Stop offset="1" stopColor="#ffe7b0" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={rightBeamId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#fff2c4" stopOpacity={0.6} />
          <Stop offset="1" stopColor="#ffe7b0" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={towerId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#f3e3cb" />
          <Stop offset="0.45" stopColor="#c9c0b2" />
          <Stop offset="1" stopColor="#5d6c72" />
        </LinearGradient>
        <LinearGradient id={fogId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#f3dfc4" stopOpacity={0} />
          <Stop offset="0.55" stopColor="#f3e2ca" stopOpacity={0.78} />
          <Stop offset="1" stopColor="#dcd9c8" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={pathOfLightId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#ffe3a6" stopOpacity={0.8} />
          <Stop offset="1" stopColor="#ffd38a" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id={deckId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#7a4a2c" />
          <Stop offset="1" stopColor="#2b1a14" />
        </LinearGradient>
      </Defs>

      <Rect fill={`url(#${skyId})`} height="236" width="400" />
      <Ellipse cx="262" cy="104" fill={`url(#${glowId})`} rx="150" ry="112" />

      <Path
        d="M0 214C34 196 62 200 96 206C128 211 150 222 176 228L176 240L0 240Z"
        fill="#7d9699"
        opacity={0.55}
      />

      <Path d="M258 101L-10 34L-10 128Z" fill={`url(#${leftBeamId})`} />
      <Path d="M266 101L410 74L410 128Z" fill={`url(#${rightBeamId})`} />

      <Rect fill={`url(#${seaId})`} height="172" width="400" y="228" />
      <Path
        d="M250 232L274 232L306 400L204 400Z"
        fill={`url(#${pathOfLightId})`}
        opacity={0.55}
      />

      <Path
        d="M176 240C186 226 198 224 206 214C214 206 226 208 236 202L292 202C304 206 310 216 322 218C338 222 346 232 364 240Z"
        fill="#1f3038"
      />
      <Path
        d="M206 214C214 206 226 208 236 202L262 202C250 212 236 212 226 222C216 228 200 230 176 240C186 226 198 224 206 214Z"
        fill="#5a6058"
        opacity={0.75}
      />

      <Path d="M250 118L274 118L281 204L243 204Z" fill={`url(#${towerId})`} />
      <Path
        d="M248.600 134L275.400 134L276.900 153L247.100 153Z"
        fill="#a8412f"
      />
      <Path
        d="M245.600 172L278.400 172L279.900 190L244.100 190Z"
        fill="#a8412f"
      />
      <Path
        d="M264 118L274 118L281 204L266 204Z"
        fill="#22343d"
        opacity={0.42}
      />
      <Rect fill="#1c2b33" height="4" rx="1" width="34" x="245" y="114" />
      <Rect fill="#26363d" height="18" width="18" x="253" y="96" />
      <Rect fill="#fff3c9" height="14" width="12" x="256" y="98" />
      <Path d="M250 96C252 86 272 86 274 96Z" fill="#1c2b33" />
      <Path d="M262 88L262 78" stroke="#1c2b33" strokeWidth="2" />
      <Circle cx="262" cy="104" fill={`url(#${lampId})`} r="24" />
      <Rect fill="#1c2b33" height="9" rx="2.500" width="5" x="259" y="160" />

      <Rect fill="#1b2a31" height="14" width="24" x="290" y="204" />
      <Path d="M287 205L302 194L317 205Z" fill="#131f25" />
      <Rect fill="#ffd98a" height="5" width="4" x="299" y="209" />

      <Rect fill={`url(#${fogId})`} height="86" width="400" y="184" />
      <Ellipse
        cx="86"
        cy="226"
        fill="#f1e2cc"
        opacity={0.34}
        rx="150"
        ry="15"
      />
      <Ellipse
        cx="352"
        cy="218"
        fill="#f1e2cc"
        opacity={0.3}
        rx="110"
        ry="12"
      />

      <Path
        d="M178 239L362 239C350 245 338 244 326 249C312 246 300 254 282 250C262 257 246 249 228 251C212 246 192 246 178 239Z"
        fill="#3c5a5e"
        opacity={0.5}
      />

      <G fill="none" stroke="#f6dcae" strokeLinecap="round">
        <Path
          d="M232 262C242 259 252 259 262 262M262 274C274 271 288 271 300 274M222 288C236 284 252 284 266 288"
          opacity={0.75}
          strokeWidth="2"
        />
        <Path
          d="M268 304C284 300 300 300 316 304M212 316C222 313 236 313 246 316M286 332C300 328 318 328 330 332"
          opacity={0.5}
          strokeWidth="2.500"
        />
        <Path
          d="M24 268C40 265 54 265 70 268M96 284C110 281 124 281 138 284M338 288C352 285 366 285 380 288M10 306C30 302 48 302 66 306M344 316C362 312 380 312 396 316"
          opacity={0.24}
          strokeWidth="2"
        />
      </G>

      <Path
        d="M-10 410C28 356 78 316 148 296C176 336 210 376 262 410Z"
        fill="#0c1b22"
      />
      <Path
        d="M18 410C52 366 92 334 146 312C168 346 196 378 234 410Z"
        fill={`url(#${deckId})`}
      />
      <G fill="none" opacity={0.6} stroke="#1c100c" strokeWidth="2">
        <Path d="M146 312L128 410M146 312L78 410M146 312L180 410" />
      </G>
      <Path
        d="M-10 410C28 356 78 316 148 296"
        fill="none"
        stroke="#e2b27c"
        strokeLinecap="round"
        strokeWidth="3.500"
      />
      <Path
        d="M148 296C176 336 210 376 262 410"
        fill="none"
        stroke="#f7d59c"
        strokeLinecap="round"
        strokeWidth="3.500"
      />
      <Path
        d="M148 298L148 274"
        stroke="#0c1b22"
        strokeLinecap="round"
        strokeWidth="5"
      />
      <Path
        d="M149 280C186 286 214 316 238 366"
        fill="none"
        opacity={0.9}
        stroke="#0c1b22"
        strokeWidth="2"
      />

      <G
        fill="none"
        stroke="#26414c"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.200"
      >
        <Path d="M96 88C101 82 106 82 110 88C114 82 120 81 126 85" />
        <Path d="M136 110C139 106 143 106 146 110C149 106 153 106 157 108" />
      </G>
    </Svg>
  )
}
