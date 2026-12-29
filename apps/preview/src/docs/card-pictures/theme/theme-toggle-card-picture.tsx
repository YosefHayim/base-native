import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import { type Design, defaultDesign } from 'touchmade/design'

interface TinyScreenProps {
  colors: Design
}

const moon =
  'M168.900 26.800a7 7 0 1 0 6.400 10.500 5.700 5.700 0 0 1-6.400-10.500Z'

// A light screen at the moment the dark one has spread half over it.
export function ThemeToggleCardPicture() {
  const { light, dark } = defaultDesign

  return (
    <Svg height={140} viewBox="0 0 200 140" width={200}>
      <Defs>
        <ClipPath id="theme-toggle-card-picture-screen">
          <Rect height={138} rx={14} width={198} x={1} y={1} />
        </ClipPath>
        <ClipPath id="theme-toggle-card-picture-spread">
          <Circle cx={168} cy={33} r={96} />
        </ClipPath>
      </Defs>

      <G clipPath="url(#theme-toggle-card-picture-screen)">
        <TinyScreen colors={light} />
        <G clipPath="url(#theme-toggle-card-picture-spread)">
          <TinyScreen colors={dark} />
          <Path
            d={moon}
            fill="none"
            stroke={dark.foreground}
            strokeWidth={1.5}
          />
        </G>
      </G>

      <Rect
        fill="none"
        height={138}
        rx={14}
        stroke={light.mutedForeground}
        strokeOpacity={0.4}
        width={198}
        x={1}
        y={1}
      />
    </Svg>
  )
}

function TinyScreen({ colors }: TinyScreenProps) {
  return (
    <>
      <Rect fill={colors.background} height={140} width={200} />
      <Rect
        fill={colors.foreground}
        height={9}
        rx={4.5}
        width={84}
        x={22}
        y={29}
      />
      <G fill={colors.mutedForeground} opacity={0.45}>
        <Rect height={6} rx={3} width={156} x={22} y={60} />
        <Rect height={6} rx={3} width={140} x={22} y={76} />
        <Rect height={6} rx={3} width={152} x={22} y={92} />
        <Rect height={6} rx={3} width={96} x={22} y={108} />
      </G>
    </>
  )
}
