import { StyleSheet } from 'react-native'
import Svg, {
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  Stop,
} from 'react-native-svg'
import { drawBox, drawPolygon } from './spread-outlines'
import {
  drawArtOutline,
  drawPageOutline,
  type PageCut,
  type PlacedScenePicture,
  type SceneArt,
  type SceneShape,
} from './theme-scene'
import {
  pickColor,
  type SceneColors,
  type ThemeColors,
} from './theme-scene-looks'
import type { SceneFrame } from './theme-scene-player'

interface SceneArtLayerProps {
  frame: SceneFrame
  colors: ThemeColors
  hasBothPages: boolean
}

interface ArtProps {
  art: SceneArt
  picture: PlacedScenePicture
  size: { width: number; height: number }
  colors: ThemeColors
  name: string
}

interface PageEdgeProps {
  cut: PageCut
  color: string
  size: { width: number; height: number }
}

interface ShapeProps {
  shape: SceneShape
  colors: SceneColors
  name: string
}

interface SceneButtonProps {
  shapes: SceneShape[]
  colors: SceneColors
  width: number
  height: number
}

// The drawings of a scene over both pages of a phone.
export function SceneArtLayer({
  frame,
  colors,
  hasBothPages,
}: SceneArtLayerProps) {
  const { picture, screen, isGettingDark } = frame
  const { width, height } = screen
  const size = { width, height }

  return (
    <Svg
      height={height}
      pointerEvents="none"
      style={styles.overPages}
      width={width}
    >
      {hasBothPages == false && (
        <PromisedPage
          colors={colors}
          isGettingDark={isGettingDark}
          picture={picture}
          size={size}
        />
      )}

      {picture.art.map(function showArt(art, place) {
        const name = `theme-scene-${place}`

        return (
          <Art
            key={name}
            art={art}
            colors={colors}
            name={name}
            picture={picture}
            size={size}
          />
        )
      })}
    </Svg>
  )
}

// While the new page isn't there yet, its plain color stands in for it.
function PromisedPage({
  picture,
  colors,
  isGettingDark,
  size,
}: {
  picture: PlacedScenePicture
  colors: ThemeColors
  isGettingDark: boolean
  size: { width: number; height: number }
}) {
  const isCut = picture.pieces.at(-1)?.cut != null
  let newColor = colors.light.page

  if (isGettingDark) {
    newColor = colors.dark.page
  }

  if (isCut == false || picture.pieces.length != 2) {
    return null
  }

  const newPart = drawPageOutline('on-new-page', picture, size)

  return <Path d={newPart ?? ''} fill={newColor} fillRule="evenodd" />
}

// A phone cuts a page along a line or an oval. Up to the real outline, the plain
// color of the page fills the rest.
export function PageEdge({ cut, color, size }: PageEdgeProps) {
  return (
    <Svg
      height={size.height}
      pointerEvents="none"
      style={styles.pageEdge}
      width={size.width}
    >
      <Path d={drawPolygon(cut.outline)} fill={color} />
    </Svg>
  )
}

function Art({ art, picture, size, colors, name }: ArtProps) {
  const outline = drawArtOutline(art, picture, size)
  const themeColors = colors[art.theme]

  const shapes = art.shapes.map(function showShape(shape, place) {
    const shapeName = `${name}-${place}`

    return (
      <Shape
        key={shapeName}
        colors={themeColors}
        name={shapeName}
        shape={shape}
      />
    )
  })

  if (outline == null) {
    return <G {...describeTransform(picture.artTransform)}>{shapes}</G>
  }

  return (
    <>
      <Defs>
        {/* Android remembers the first shape of a clip, so each one is new. */}
        <ClipPath key={outline} id={name}>
          <Path clipRule="evenodd" d={outline} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${name})`} clipRule="evenodd">
        <G {...describeTransform(picture.artTransform)}>{shapes}</G>
      </G>
    </>
  )
}

function Shape({ shape, colors, name }: ShapeProps) {
  const { path, fill = 'none', stroke = 'none', clip } = shape
  const gradientName = `${name}-fill`
  let shownFill = `url(#${gradientName})`

  if (typeof fill == 'string') {
    shownFill = pickColor(fill, colors)
  }

  const drawn = (
    <Path
      d={path}
      fill={shownFill}
      opacity={shape.opacity ?? 1}
      stroke={pickColor(stroke, colors)}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={shape.strokeWidth ?? 0}
      {...describeTransform(shape.transform)}
    />
  )

  return (
    <>
      {typeof fill != 'string' && (
        <Defs>
          <LinearGradient
            gradientUnits="userSpaceOnUse"
            id={gradientName}
            x1={fill.from.x}
            x2={fill.to.x}
            y1={fill.from.y}
            y2={fill.to.y}
          >
            {fill.stops.map(function showStop({ offset, color }) {
              const stopColor = pickColor(color, colors)

              return <Stop key={offset} offset={offset} stopColor={stopColor} />
            })}
          </LinearGradient>
        </Defs>
      )}
      {clip != null && (
        <Defs>
          <ClipPath id={name}>
            <Path d={drawBox(clip)} />
          </ClipPath>
        </Defs>
      )}
      {clip != null && <G clipPath={`url(#${name})`}>{drawn}</G>}
      {clip == null && drawn}
    </>
  )
}

// An iPhone keeps the last transform of a drawing when it gets none, and then a
// rope that takes the place of a moved shape is drawn off the screen.
function describeTransform(transform: string | null | undefined) {
  return { transform: transform ?? UNMOVED }
}

const UNMOVED = 'translate(0 0)'

// The button of a scene while nothing plays, in the middle of its own square.
export function SceneButton({
  shapes,
  colors,
  width,
  height,
}: SceneButtonProps) {
  // The touch belongs to the button below. This drawing leaves when a scene
  // starts, and a phone would lose the finger together with it.
  return (
    <Svg height={height} pointerEvents="none" width={width}>
      {shapes.map(function showShape(shape, place) {
        const name = `scene-button-${place}`

        return <Shape key={name} colors={colors} name={name} shape={shape} />
      })}
    </Svg>
  )
}

const styles = StyleSheet.create({
  pageEdge: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  overPages: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 100,
  },
})
