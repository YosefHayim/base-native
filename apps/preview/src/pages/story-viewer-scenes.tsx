import type { ReactNode } from 'react'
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

interface SceneProps {
  children: ReactNode
}

function Scene({ children }: SceneProps) {
  return (
    <Svg
      height="100%"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 360 640"
      width="100%"
    >
      {children}
    </Svg>
  )
}

export function WheelScene() {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="wheel-wall" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#e9dccb" />
          <Stop offset="1" stopColor="#b99f86" />
        </LinearGradient>
        <LinearGradient id="wheel-clay" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#d9946c" />
          <Stop offset="0.35" stopColor="#c67b54" />
          <Stop offset="1" stopColor="#7c422b" />
        </LinearGradient>
        <LinearGradient id="wheel-plate" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#8b8078" />
          <Stop offset="0.4" stopColor="#6a605a" />
          <Stop offset="1" stopColor="#39322f" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#wheel-wall)" height="640" width="360" />
      <Path d="M-20 60L190 130V400L-20 360z" fill="#fff6e6" opacity="0.5" />
      <Path
        d="M76 92l8 3v286l-8-1.5zM-20 206l210 52v8l-210-52z"
        fill="#c6ad94"
        opacity="0.7"
      />
      <Rect fill="#5c4538" height="200" width="360" y="470" />
      <Rect fill="#6e5445" height="5" width="360" y="470" />
      <Path d="M150 476h60l10 164h-80z" fill="#2f2825" />
      <Ellipse cx="180" cy="474" fill="#2b2421" rx="140" ry="34" />
      <Ellipse cx="180" cy="464" fill="url(#wheel-plate)" rx="140" ry="34" />
      <Ellipse
        cx="180"
        cy="463"
        fill="none"
        rx="112"
        ry="26"
        stroke="#a3968c"
        strokeOpacity="0.45"
      />
      <Ellipse cx="192" cy="462" fill="#2b2421" opacity="0.5" rx="84" ry="16" />
      <Path
        d="M92 318C94 384 122 440 136 458C150 470 210 470 224 458C238 440 266 384 268 318z"
        fill="url(#wheel-clay)"
      />
      <Ellipse cx="180" cy="318" fill="#e0a07a" rx="88" ry="23" />
      <Ellipse cx="180" cy="320" fill="#6b3622" rx="79" ry="18" />
      <Path
        d="M102 324C118 339 148 344 180 344C160 336 126 334 102 324z"
        fill="#a5613f"
      />
      <Path
        d="M99 354C128 372 230 372 261 354M107 386C136 402 226 402 253 386M119 416C146 430 216 430 241 416"
        fill="none"
        stroke="#f0b893"
        strokeLinecap="round"
        strokeOpacity="0.35"
        strokeWidth="2.5"
      />
      <Path
        d="M110 344C116 386 132 424 146 448"
        fill="none"
        stroke="#ffe2cb"
        strokeLinecap="round"
        strokeOpacity="0.4"
        strokeWidth="8"
      />
    </Scene>
  )
}

export function ShelfScene() {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="shelf-wall" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#c9d0c8" />
          <Stop offset="1" stopColor="#8d9a93" />
        </LinearGradient>
        <LinearGradient id="shelf-clay" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#efe4d6" />
          <Stop offset="0.45" stopColor="#d8c6b2" />
          <Stop offset="1" stopColor="#92796a" />
        </LinearGradient>
        <LinearGradient id="shelf-wood" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#b98f69" />
          <Stop offset="1" stopColor="#7d5a3d" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#shelf-wall)" height="640" width="360" />
      <Path d="M0 40L360 220V400L0 220z" fill="#fffbe9" opacity="0.28" />
      <Path d="M0 300L360 480V540L0 360z" fill="#fffbe9" opacity="0.2" />
      <G fill="url(#shelf-clay)">
        <Path d="M66 248C36 244 30 196 52 176C62 166 62 150 58 138H98C94 150 94 166 104 176C126 196 120 244 90 248z" />
        <Path d="M152 248C142 214 146 180 158 158H206C218 180 222 214 212 248z" />
        <Path d="M262 248C236 236 238 190 268 184C280 180 282 130 278 112H302C298 130 300 180 312 184C342 190 344 236 318 248z" />
        <Path d="M44 448C30 410 38 372 60 350H112C134 372 142 410 128 448z" />
        <Path d="M170 448C146 440 142 402 166 392C178 386 180 344 176 318H208C204 344 206 386 218 392C242 402 238 440 214 448z" />
        <Path d="M258 448C250 424 246 402 248 384H330C332 402 328 424 320 448z" />
      </G>
      <G fill="#7a6354">
        <Ellipse cx="78" cy="138" rx="20" ry="4.5" />
        <Ellipse cx="182" cy="158" rx="24" ry="5.5" />
        <Ellipse cx="290" cy="112" rx="12" ry="3" />
        <Ellipse cx="86" cy="350" rx="26" ry="6" />
        <Ellipse cx="192" cy="318" rx="16" ry="4" />
        <Ellipse cx="289" cy="384" rx="41" ry="8" />
      </G>
      <Path
        d="M0 262H360V300H0zM0 462H360V500H0z"
        fill="#3d463f"
        opacity="0.2"
      />
      <Path d="M0 248H360V264H0zM0 448H360V464H0z" fill="url(#shelf-wood)" />
      <Path
        d="M0 249H360M0 449H360"
        fill="none"
        stroke="#e3bf98"
        strokeOpacity="0.8"
        strokeWidth="1.5"
      />
    </Scene>
  )
}

export function GlazesScene() {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="glazes-table" x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor="#efe7db" />
          <Stop offset="1" stopColor="#cdbfae" />
        </LinearGradient>
        <RadialGradient cx="0.36" cy="0.3" id="glazes-light" r="0.75">
          <Stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
          <Stop offset="0.45" stopColor="#ffffff" stopOpacity="0.06" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.28" />
        </RadialGradient>
      </Defs>
      <Rect fill="url(#glazes-table)" height="640" width="360" />
      <GlazeBowl across={118} color="#8fb8a4" down={196} size={86} />
      <GlazeBowl across={272} color="#2f4d7c" down={300} size={62} />
      <GlazeBowl across={104} color="#9c4a2c" down={396} size={68} />
      <GlazeBowl across={252} color="#e6d3ac" down={462} size={78} />
      <G transform="rotate(34 190 330)">
        <Rect
          fill="#5c4a3c"
          height="11"
          opacity="0.24"
          rx="5"
          width="210"
          x="92"
          y="340"
        />
        <Rect fill="#c99b69" height="9" rx="4.5" width="164" x="138" y="325" />
        <Rect fill="#b9b4ac" height="11" rx="1.5" width="26" x="114" y="324" />
        <Path
          d="M114 324C96 320 82 326 66 331C82 336 96 340 114 335z"
          fill="#4c6f61"
        />
      </G>
    </Scene>
  )
}

interface GlazeBowlProps {
  across: number
  down: number
  size: number
  color: string
}

function GlazeBowl({ across, down, size, color }: GlazeBowlProps) {
  return (
    <G>
      <Circle
        cx={across + 9}
        cy={down + 13}
        fill="#5c4a3c"
        opacity="0.24"
        r={size}
      />
      <Circle cx={across} cy={down} fill="#f7f1e7" r={size} />
      <Circle cx={across} cy={down} fill="#a89a8a" r={size * 0.9} />
      <Circle cx={across} cy={down} fill={color} r={size * 0.86} />
      <Circle cx={across} cy={down} fill="url(#glazes-light)" r={size * 0.86} />
    </G>
  )
}

export function DippedScene() {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="dipped-wall" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#24443b" />
          <Stop offset="0.72" stopColor="#3f6a5c" />
          <Stop offset="1" stopColor="#1d332d" />
        </LinearGradient>
        <LinearGradient id="dipped-clay" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#f3e2ce" />
          <Stop offset="0.4" stopColor="#dcbf9f" />
          <Stop offset="1" stopColor="#7e5f49" />
        </LinearGradient>
        <LinearGradient id="dipped-glaze" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#d3ecdd" />
          <Stop offset="0.35" stopColor="#8fc2ac" />
          <Stop offset="1" stopColor="#2f5d4e" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#dipped-wall)" height="640" width="360" />
      <Circle cx="180" cy="280" fill="#a9d1bf" opacity="0.1" r="168" />
      <Path d="M0 494H360V640H0z" fill="#182a25" />
      <Ellipse
        cx="206"
        cy="500"
        fill="#0b1512"
        opacity="0.6"
        rx="112"
        ry="15"
      />
      <Path
        d="M124 500C76 440 66 344 120 294C146 268 152 226 142 172H218C208 226 214 268 240 294C294 344 284 440 236 500z"
        fill="url(#dipped-clay)"
      />
      <Path
        d="M142 172H218C208 226 214 268 240 294C262 314 273 342 275 372C268 384 262 366 252 370C244 374 246 412 238 412C230 412 232 372 220 370C206 368 210 392 200 392C190 392 194 366 180 366C166 366 170 432 161 432C152 432 157 372 143 370C130 368 134 398 124 398C115 398 118 366 106 368C96 370 94 384 85 374C87 342 98 314 120 294C146 268 152 226 142 172z"
        fill="url(#dipped-glaze)"
      />
      <Ellipse cx="180" cy="172" fill="#c3e2d3" rx="38" ry="9" />
      <Ellipse cx="180" cy="173.500" fill="#1f3b33" rx="32" ry="6.500" />
      <Path
        d="M114 326C98 348 95 366 97 356C99 342 106 330 122 314zM154 196C158 226 152 254 144 272C154 256 164 228 160 196z"
        fill="#ffffff"
        opacity="0.6"
      />
    </Scene>
  )
}

export function KilnScene() {
  return (
    <Scene>
      <Defs>
        <RadialGradient cx="0.5" cy="0.62" id="kiln-fire" r="0.72">
          <Stop offset="0" stopColor="#fff3c9" />
          <Stop offset="0.35" stopColor="#ffb04d" />
          <Stop offset="0.75" stopColor="#e2521f" />
          <Stop offset="1" stopColor="#7c1d12" />
        </RadialGradient>
        <RadialGradient cx="0.5" cy="0.5" id="kiln-glow" r="0.5">
          <Stop offset="0" stopColor="#ff7a2e" stopOpacity="0.62" />
          <Stop offset="1" stopColor="#ff7a2e" stopOpacity="0" />
        </RadialGradient>
      </Defs>
      <Rect fill="#1b1210" height="640" width="360" />
      <Path
        d="M0 118H360M0 166H360M0 214H360M0 262H360M0 310H360M0 358H360M0 406H360M0 454H360M60 118v48M180 118v48M300 118v48M0 166v48M120 166v48M240 166v48M60 214v48M300 214v48M20 262v48M340 262v48M46 310v48M314 310v48M20 358v48M340 358v48M46 406v48M314 406v48"
        fill="none"
        stroke="#4a2a20"
        strokeWidth="2"
      />
      <Ellipse cx="180" cy="350" fill="url(#kiln-glow)" rx="250" ry="260" />
      <Path
        d="M66 500V318C66 254 116 204 180 204S294 254 294 318V500z"
        fill="#321a14"
      />
      <Path
        d="M82 500V320C82 264 126 220 180 220S278 264 278 320V500z"
        fill="url(#kiln-fire)"
      />
      <G fill="#5d160c">
        <Path d="M112 388C96 380 94 350 110 340C118 334 118 322 116 312H140C138 322 138 334 146 340C162 350 160 380 144 388z" />
        <Path d="M172 388C164 366 166 336 172 320H210C216 336 218 366 210 388z" />
        <Path d="M230 388C222 378 220 362 220 352H262C262 362 260 378 252 388z" />
        <Path d="M82 388H278V396H82z" />
        <Path d="M104 500C94 474 94 446 104 428H148C158 446 158 474 148 500z" />
        <Path d="M188 500C170 490 170 458 188 450C196 444 198 432 196 420H222C220 432 222 444 230 450C248 458 248 490 230 500z" />
      </G>
      <Path d="M0 500H360V640H0z" fill="#120c0a" />
      <Path d="M82 500H278L330 640H30z" fill="#ff8a3c" opacity="0.2" />
    </Scene>
  )
}

export function TableScene() {
  return (
    <Scene>
      <Defs>
        <LinearGradient id="table-wall" x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor="#dfa184" />
          <Stop offset="1" stopColor="#f1cdb2" />
        </LinearGradient>
        <LinearGradient id="table-vase" x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor="#ffffff" />
          <Stop offset="0.45" stopColor="#efe7dc" />
          <Stop offset="1" stopColor="#a4938a" />
        </LinearGradient>
      </Defs>
      <Rect fill="url(#table-wall)" height="640" width="360" />
      <Circle cx="238" cy="214" fill="#fbe8d3" opacity="0.85" r="92" />
      <Path
        d="M172 336C168 270 150 214 108 152M164 270C190 240 208 206 214 150M150 222C130 214 112 212 92 220M190 236C214 232 232 222 252 204"
        fill="none"
        stroke="#5a3a30"
        strokeLinecap="round"
        strokeWidth="3"
      />
      <G fill="#7d8f68">
        <Path d="M108 152C86 140 82 118 88 100C106 110 114 130 108 152z" />
        <Path d="M214 150C204 128 210 108 224 96C234 114 230 136 214 150z" />
        <Path d="M92 220C72 226 58 218 50 204C68 198 84 206 92 220z" />
        <Path d="M252 204C258 184 274 176 292 176C288 194 272 206 252 204z" />
      </G>
      <G fill="#5f724e">
        <Path d="M130 188C112 194 98 188 90 176C106 170 122 174 130 188z" />
        <Path d="M206 190C224 188 236 178 240 164C222 164 210 174 206 190z" />
        <Path d="M158 246C142 256 126 254 116 244C130 234 148 236 158 246z" />
        <Path d="M170 300C184 292 196 294 206 304C194 314 178 312 170 300z" />
      </G>
      <Path d="M0 494H360V640H0z" fill="#a85d44" />
      <Path d="M0 494H360V500H0z" fill="#c67c5e" />
      <Path d="M150 504H330L300 526H140z" fill="#5a2a1e" opacity="0.28" />
      <Path
        d="M130 508C88 478 82 404 128 372C146 360 152 348 150 330H194C192 348 198 360 216 372C262 404 256 478 214 508z"
        fill="url(#table-vase)"
      />
      <Ellipse cx="172" cy="330" fill="#8c7467" rx="22" ry="5" />
      <Path
        d="M96 432C140 446 204 446 248 432"
        fill="none"
        stroke="#30508a"
        strokeWidth="5"
      />
      <Path
        d="M99 446C142 459 202 459 245 446"
        fill="none"
        stroke="#30508a"
        strokeWidth="1.500"
      />
    </Scene>
  )
}
