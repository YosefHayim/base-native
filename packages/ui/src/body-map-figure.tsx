import { Component, useEffect, useId, useState } from 'react'
import { Animated } from 'react-native'
import { ClipPath, Defs, G, Path, Svg } from 'react-native-svg'

import { BODY_AREAS, type BodyAreaId } from './body-map-areas'
import {
  BODY_DETAILS,
  BODY_OUTLINES,
  type BodySide,
  FIGURE_BOX,
} from './body-map-drawing'
import {
  type BodyMapLevels,
  type BodyMapValue,
  readLevel,
} from './body-map-levels'
import { useTheme } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

interface BodyMapFigureProps {
  side: BodySide
  value: BodyMapValue
  levels: BodyMapLevels
  touchedAreaId: BodyAreaId | undefined
  focusedAreaId: BodyAreaId | undefined
}

interface AreaColorProps {
  path: string
  strength: number
}

interface FillProps {
  color: string
  opacity: number
  path: string
}

interface FocusLineProps {
  areaId: BodyAreaId
  side: BodySide
  outlineClip: string
}

export function BodyMapFigure({
  side,
  value,
  levels,
  touchedAreaId,
  focusedAreaId,
}: BodyMapFigureProps) {
  const theme = useTheme()
  const outlineId = `body-map-${side}-${useId().replaceAll(':', '')}`
  const outlineClip = `url(#${outlineId})`
  const outline = BODY_OUTLINES[side]
  const areas = BODY_AREAS[side]

  return (
    <Svg height="100%" viewBox={VIEW_BOX} width="100%">
      <Defs>
        <ClipPath id={outlineId}>
          <Path d={outline} />
        </ClipPath>
      </Defs>

      <G clipPath={outlineClip}>
        <Path d={outline} fill={theme.border} />

        {areas.map(function drawAreaColor(area) {
          const level = readLevel({ value, areaId: area.id, levels })

          return (
            <AreaColor
              key={area.id}
              path={area.path}
              strength={(level / levels) * STRONGEST_COLOR}
            />
          )
        })}

        {areas.map(function drawTouch(area) {
          if (area.id != touchedAreaId) {
            return null
          }

          return (
            <Path
              d={area.path}
              fill={theme.foreground}
              fillOpacity={0.07}
              key={area.id}
            />
          )
        })}

        {SHADE_WIDTHS.map(function drawShade(width) {
          return (
            <Path
              d={outline}
              fill="none"
              key={width}
              stroke={SHADOW}
              strokeOpacity={SHADE_OPACITY}
              strokeWidth={width}
            />
          )
        })}

        {BODY_DETAILS[side].map(function drawDetail(line) {
          return (
            <Path
              d={line}
              fill="none"
              key={line}
              stroke={theme.mutedForeground}
              strokeLinecap="round"
              strokeOpacity={0.4}
              strokeWidth={1.4}
            />
          )
        })}

        {areas.map(function drawBorder(area) {
          return (
            <Path
              d={area.path}
              fill="none"
              key={area.id}
              stroke={theme.background}
              strokeLinejoin="round"
              strokeWidth={2.4}
            />
          )
        })}
      </G>

      {focusedAreaId != null && (
        <FocusLine
          areaId={focusedAreaId}
          outlineClip={outlineClip}
          side={side}
        />
      )}
    </Svg>
  )
}

function AreaColor({ path, strength }: AreaColorProps) {
  const theme = useTheme()
  const isMotionReduced = useReducedMotion()
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(strength)
  })

  useEffect(
    function fillArea() {
      const filling = Animated.timing(opacity, {
        toValue: strength,
        duration: pickMotionMilliseconds(isMotionReduced, FILL_MILLISECONDS),
        useNativeDriver: false,
      })

      filling.start()
    },
    [isMotionReduced, opacity, strength],
  )

  return <AnimatedFill color={theme.primary} opacity={opacity} path={path} />
}

// A class, because Animated repaints only what it can hold a reference to. It
// also adds settings a browser's path doesn't know, which stay behind here.
class Fill extends Component<FillProps> {
  override render() {
    const { color, opacity, path } = this.props

    return <Path d={path} fill={color} fillOpacity={opacity} />
  }
}

// The area's lines and the body's edge, drawn only where both lie, make one
// contour. Half of its width falls outside and is cut off. A light line inside
// the dark one keeps it visible on every level.
function FocusLine({ areaId, side, outlineClip }: FocusLineProps) {
  const theme = useTheme()
  const areaClipId = `body-map-focus-${useId().replaceAll(':', '')}`
  const area = BODY_AREAS[side].find(function isFocused(one) {
    return one.id == areaId
  })

  if (area == null) {
    return null
  }

  return (
    <G>
      <Defs>
        <ClipPath id={areaClipId}>
          <Path d={area.path} />
        </ClipPath>
      </Defs>

      <G clipPath={outlineClip}>
        <G clipPath={`url(#${areaClipId})`}>
          <G
            fill="none"
            stroke={theme.background}
            strokeWidth={FOCUS_WIDTH * 2}
          >
            <Path d={area.path} />
            <Path d={BODY_OUTLINES[side]} />
          </G>
          <G fill="none" stroke={theme.foreground} strokeWidth={FOCUS_WIDTH}>
            <Path d={area.path} />
            <Path d={BODY_OUTLINES[side]} />
          </G>
        </G>
      </G>
    </G>
  )
}

const AnimatedFill = Animated.createAnimatedComponent(Fill)

const VIEW_BOX = `${FIGURE_BOX.left} ${FIGURE_BOX.top} ${FIGURE_BOX.width} ${FIGURE_BOX.height}`

// Shadow falls the same way whatever the theme is. Many thin layers from the
// edge inwards make the body round, because phones can't blur a drawing.
const SHADOW = '#000000'
const SHADE_OPACITY = 0.009
const SHADE_WIDTHS = [
  4, 7.4, 10.8, 14.2, 17.6, 21, 24.4, 27.8, 31.2, 34.6, 38, 41.4, 44.8, 48.2,
]

// A little of the body stays visible under the strongest color.
const STRONGEST_COLOR = 0.88
const FILL_MILLISECONDS = 220
const FOCUS_WIDTH = 7
