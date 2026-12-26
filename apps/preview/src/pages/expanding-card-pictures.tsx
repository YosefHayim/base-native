import Svg, {
  Circle,
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

export type MadeiraPlace = 'waterfall' | 'peaks' | 'headland'

interface MadeiraPictureProps {
  place: MadeiraPlace
}

export function MadeiraPicture({ place }: MadeiraPictureProps) {
  switch (place) {
    case 'waterfall':
      return <Waterfall />

    case 'peaks':
      return <Peaks />

    case 'headland':
      return <Headland />
  }
}

function Waterfall() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 400 400"
      width="100%"
    >
      <Defs>
        <LinearGradient id="gorge-air" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#dfe9d6" />
          <Stop offset="0.5" stopColor="#86a889" />
          <Stop offset="1" stopColor="#2f5a4c" />
        </LinearGradient>
        <LinearGradient id="gorge-back" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#8fb08c" />
          <Stop offset="1" stopColor="#3b6a55" />
        </LinearGradient>
        <LinearGradient id="gorge-middle" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#4f7d5c" />
          <Stop offset="1" stopColor="#1e4639" />
        </LinearGradient>
        <LinearGradient id="gorge-front" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#2a5541" />
          <Stop offset="1" stopColor="#0f2b25" />
        </LinearGradient>
        <LinearGradient id="gorge-fall" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.75" />
          <Stop offset="0.7" stopColor="#ffffff" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#ffffff" stopOpacity="0.5" />
        </LinearGradient>
        <LinearGradient id="gorge-pool" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#8cc4a9" />
          <Stop offset="1" stopColor="#1d5a50" />
        </LinearGradient>
        <RadialGradient id="gorge-mist" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.7" />
          <Stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </RadialGradient>
      </Defs>

      <Rect fill="url(#gorge-air)" height="400" width="400" />
      <Path
        d="M0 0 H172 C182 22 176 40 186 62 C178 120 190 190 180 292 H0 Z M400 0 H236 C226 26 230 44 216 64 C226 130 212 200 222 292 H400 Z"
        fill="url(#gorge-back)"
      />
      <Path
        d="M164 74 C178 66 186 50 201 52 C216 50 222 64 238 72 V292 H164 Z"
        fill="url(#gorge-back)"
      />
      <Path
        d="M193 54 C198 50 206 50 210 54 C208 110 213 190 216 288 H187 C191 190 195 110 193 54 Z"
        fill="url(#gorge-fall)"
      />
      <Path
        d="M201 56 C199 120 203 200 199 286 M206 70 C205 140 210 210 209 286"
        fill="none"
        stroke="#7fa898"
        strokeOpacity="0.35"
        strokeWidth="1.4"
      />
      <Path
        d="M0 0 H112 C128 40 112 70 134 108 C126 150 152 190 142 230 C150 256 146 280 158 304 H0 Z"
        fill="url(#gorge-middle)"
      />
      <Path
        d="M400 0 H292 C274 34 288 74 264 110 C272 154 250 184 258 226 C246 254 252 282 242 304 H400 Z"
        fill="url(#gorge-middle)"
      />
      <Path
        d="M124 118 C108 160 126 200 114 262 M96 40 C84 90 100 130 84 190 M276 122 C290 168 276 214 288 268 M312 30 C322 84 306 126 320 186"
        fill="none"
        stroke="#8fb58d"
        strokeLinecap="round"
        strokeOpacity="0.28"
        strokeWidth="2"
      />
      <Ellipse cx="201" cy="312" fill="url(#gorge-pool)" rx="128" ry="34" />
      <Path
        d="M128 306 H176 M226 304 H282 M150 320 H206 M218 326 H262 M176 334 H226"
        stroke="#e4f3e6"
        strokeLinecap="round"
        strokeOpacity="0.55"
        strokeWidth="1.6"
      />
      <Ellipse cx="201" cy="286" fill="url(#gorge-mist)" rx="74" ry="34" />
      <Path
        d="M0 128 C26 150 44 176 48 214 C76 232 82 268 104 290 C122 318 152 330 164 346 C196 352 236 350 252 340 C280 326 296 312 306 286 C330 268 334 232 356 214 C360 176 376 152 400 134 V400 H0 Z"
        fill="url(#gorge-front)"
      />
      <Path
        d="M0 330 C36 312 74 316 108 350 C74 338 40 344 0 366 Z M22 400 C34 360 74 342 118 352 C82 360 58 376 50 400 Z M400 322 C366 306 326 314 296 348 C330 336 364 340 400 362 Z M382 400 C368 362 328 344 286 354 C322 362 344 378 352 400 Z M150 400 C156 374 178 360 204 362 C184 370 174 382 172 400 Z"
        fill="#1f4a39"
      />
      <Path
        d="M0 346 C38 324 70 324 104 348 M34 400 C48 370 78 354 114 353 M400 340 C362 320 332 322 300 346 M368 400 C356 372 324 356 290 355"
        fill="none"
        stroke="#6c9a6e"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
    </Svg>
  )
}

function Peaks() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 400 400"
      width="100%"
    >
      <Defs>
        <LinearGradient id="dawn-sky" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#47628a" />
          <Stop offset="0.32" stopColor="#a99fb4" />
          <Stop offset="0.52" stopColor="#f4c6a0" />
          <Stop offset="0.7" stopColor="#fbe3c4" />
        </LinearGradient>
        <RadialGradient id="dawn-sun" cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor="#fff6df" stopOpacity="0.95" />
          <Stop offset="1" stopColor="#ffe2b4" stopOpacity="0" />
        </RadialGradient>
        <LinearGradient id="dawn-far" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#8d86a3" />
          <Stop offset="1" stopColor="#dfc0b4" />
        </LinearGradient>
        <LinearGradient id="dawn-ridge" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#4d4c68" />
          <Stop offset="1" stopColor="#9b8798" />
        </LinearGradient>
        <LinearGradient id="dawn-near" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#33344c" />
          <Stop offset="1" stopColor="#1c1f31" />
        </LinearGradient>
        <LinearGradient id="dawn-cloud" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#fff3e4" />
          <Stop offset="1" stopColor="#d3bdc6" />
        </LinearGradient>
      </Defs>

      <Rect fill="url(#dawn-sky)" height="400" width="400" />
      <Circle cx="262" cy="188" fill="url(#dawn-sun)" r="120" />
      <Circle cx="262" cy="188" fill="#fffaf0" r="13" />
      <Path
        d="M0 214 L30 196 L52 204 L84 176 L112 200 L140 190 L176 214 L214 202 L248 216 L290 196 L322 210 L356 184 L400 206 V300 H0 Z"
        fill="url(#dawn-far)"
      />
      <Path
        d="M0 246 C40 232 70 240 104 236 C150 226 186 242 226 236 C280 228 330 240 400 230 V320 H0 Z"
        fill="url(#dawn-cloud)"
      />
      <Path
        d="M56 300 L96 238 L112 214 L122 218 L138 176 L150 158 L158 164 L168 148 L182 178 L190 174 L206 212 L220 222 L236 256 L262 274 L290 300 Z"
        fill="url(#dawn-ridge)"
      />
      <Path
        d="M168 148 L182 178 L190 174 L206 212 L220 222 L236 256 L262 274 L290 300 H214 L200 254 L186 232 L178 196 Z"
        fill="#f3b894"
        fillOpacity="0.42"
      />
      <Path
        d="M0 292 C34 272 62 284 92 278 C128 264 160 286 200 280 C250 268 290 288 330 276 C356 270 380 278 400 270 V370 H0 Z"
        fill="url(#dawn-cloud)"
      />
      <Path
        d="M400 400 H60 L104 366 L146 356 L186 326 L214 322 L246 290 L262 286 L286 246 L300 240 L316 208 L330 214 L346 186 L364 196 L378 176 L400 188 Z"
        fill="url(#dawn-near)"
      />
      <Path
        d="M346 186 L364 196 L378 176 L400 188 V214 L374 206 L356 222 Z M286 246 L300 240 L316 208 L330 214 L318 240 L304 262 Z"
        fill="#c98d7c"
        fillOpacity="0.4"
      />
      <Path
        d="M96 386 C140 372 172 366 196 346 C214 330 236 332 250 312 C264 294 284 292 298 270 C310 252 330 250 340 228"
        fill="none"
        stroke="#f6d2b1"
        strokeLinecap="round"
        strokeWidth="2.2"
      />
      <Path
        d="M0 350 C30 336 60 344 92 352 C70 364 74 384 40 400 H0 Z"
        fill="#e9d3d2"
        fillOpacity="0.85"
      />
    </Svg>
  )
}

function Headland() {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 400 400"
      width="100%"
    >
      <Defs>
        <LinearGradient id="cape-sky" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#8fbad3" />
          <Stop offset="1" stopColor="#eef0e4" />
        </LinearGradient>
        <LinearGradient id="cape-sea" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#5c9db4" />
          <Stop offset="0.45" stopColor="#2b7690" />
          <Stop offset="1" stopColor="#12475f" />
        </LinearGradient>
        <LinearGradient id="cape-rock" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#d99a63" />
          <Stop offset="0.55" stopColor="#a85a3f" />
          <Stop offset="1" stopColor="#5f3130" />
        </LinearGradient>
        <LinearGradient id="cape-far" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#c39a80" />
          <Stop offset="1" stopColor="#8b6a68" />
        </LinearGradient>
        <LinearGradient id="cape-grass" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#d8c07c" />
          <Stop offset="1" stopColor="#b98a4d" />
        </LinearGradient>
      </Defs>

      <Rect fill="url(#cape-sky)" height="180" width="400" />
      <Rect fill="url(#cape-sea)" height="230" width="400" y="170" />
      <Path
        d="M268 172 L282 154 L300 150 L314 136 L332 146 L346 144 L362 160 L378 172 Z M392 172 L400 164 V172 Z"
        fill="url(#cape-far)"
      />
      <Path
        d="M120 178 L138 150 L160 142 L178 122 L200 118 L216 132 L236 136 L252 158 L262 180 C240 186 150 188 120 178 Z"
        fill="url(#cape-rock)"
      />
      <Path
        d="M138 150 L160 142 L178 122 L200 118 L216 132 L236 136 L240 142 L214 142 L196 130 L178 138 L162 152 Z"
        fill="url(#cape-grass)"
      />
      <Path
        d="M0 116 L34 104 L70 110 L98 134 L128 146 L150 172 L186 184 L204 208 L238 222 L250 246 L236 262 L198 266 L172 288 L128 296 L104 330 L56 346 L36 378 L0 392 Z"
        fill="url(#cape-rock)"
      />
      <Path
        d="M0 116 L34 104 L70 110 L98 134 L128 146 L150 172 L186 184 L204 208 L238 222 L206 226 L176 208 L144 206 L112 180 L78 178 L46 154 L0 160 Z"
        fill="url(#cape-grass)"
      />
      <Path
        d="M0 206 C40 204 70 226 108 226 C146 228 170 246 222 244 M0 246 C36 246 62 264 98 262 C130 262 150 270 186 264 M0 292 C30 292 52 304 92 298"
        fill="none"
        stroke="#f0c08c"
        strokeOpacity="0.45"
        strokeWidth="3"
      />
      <Path
        d="M46 154 L58 200 L50 262 M112 180 L118 226 L110 290 M176 208 L176 240 L168 284"
        fill="none"
        stroke="#4f2a2c"
        strokeOpacity="0.3"
        strokeWidth="5"
      />
      <Path
        d="M0 134 C30 126 60 128 84 150 C104 164 128 164 148 186 C166 196 184 194 206 214"
        fill="none"
        stroke="#f7e8c4"
        strokeDasharray="7 5"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <Path
        d="M40 384 C60 350 84 356 108 336 C134 300 158 304 178 292 C204 270 230 276 256 250"
        fill="none"
        stroke="#e8f6f3"
        strokeLinecap="round"
        strokeOpacity="0.8"
        strokeWidth="4"
      />
      <Path
        d="M286 212 H330 M344 230 H384 M296 254 H348 M262 288 H300 M322 300 H376 M216 326 H262 M286 342 H344 M150 362 H204 M236 380 H300 M346 372 H392"
        stroke="#bfe0e2"
        strokeLinecap="round"
        strokeOpacity="0.4"
        strokeWidth="2"
      />
      <Path
        d="M306 276 L324 246 V276 Z M328 276 L328 252 L340 276 Z M302 280 H344 L336 288 H310 Z"
        fill="#fbf7ec"
      />
    </Svg>
  )
}
