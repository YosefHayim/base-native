import { Button } from 'base-native/button'
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from 'base-native/button-group'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import Svg, { Circle, Path, Rect } from 'react-native-svg'

import copy from '@/copy/button-group.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const SMALLEST_ZOOM = 50
const LARGEST_ZOOM = 150
const ZOOM_STEP = 25
// Small enough that the whole plan still fits a phone at the largest zoom.
const PLAN_WIDTH_AT_FULL_ZOOM = 170
const PLAN_HEIGHT_AT_FULL_ZOOM = 102

export function ButtonGroupShowcase() {
  const [zoom, setZoom] = useState(100)

  function handleZoomOut() {
    setZoom(zoom - ZOOM_STEP)
  }

  function handleZoomIn() {
    setZoom(zoom + ZOOM_STEP)
  }

  const zoomLabel = `${zoom}%`
  const planSize = {
    width: (PLAN_WIDTH_AT_FULL_ZOOM * zoom) / 100,
    height: (PLAN_HEIGHT_AT_FULL_ZOOM * zoom) / 100,
  }

  return (
    <ShowcaseSheet>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.plan}>
        <View style={[looks.room, planSize]}>
          <KitchenDrawing />
          <Text style={looks.roomName}>{copy.showcaseRoom}</Text>
        </View>
      </View>

      <View style={looks.toolbar}>
        <ButtonGroup entrance="none">
          <Button
            entrance="none"
            disabled={zoom == SMALLEST_ZOOM}
            label={copy.showcaseZoomOut}
            variant="outline"
            onPress={handleZoomOut}
          />
          <ButtonGroupSeparator />
          <ButtonGroupText>{zoomLabel}</ButtonGroupText>
          <ButtonGroupSeparator />
          <Button
            entrance="none"
            disabled={zoom == LARGEST_ZOOM}
            label={copy.showcaseZoomIn}
            variant="outline"
            onPress={handleZoomIn}
          />
        </ButtonGroup>
      </View>
    </ShowcaseSheet>
  )
}

function KitchenDrawing() {
  return (
    <Svg height="100%" viewBox="0 0 240 144" width="100%">
      <Rect fill={design.background} height={128} width={224} x={8} y={8} />

      {/* Counter along the top and right walls */}
      <Path
        d="M 10 10 H 230 V 134 H 202 V 38 H 10 Z"
        fill={design.accent}
        stroke={design.mutedForeground}
      />

      {/* Sink and hob */}
      <Rect
        fill={design.background}
        height={18}
        rx={5}
        stroke={design.mutedForeground}
        width={32}
        x={104}
        y={15}
      />
      <Circle cx={210} cy={70} fill="none" r={4} stroke={design.foreground} />
      <Circle cx={222} cy={70} fill="none" r={4} stroke={design.foreground} />
      <Circle cx={210} cy={84} fill="none" r={4} stroke={design.foreground} />
      <Circle cx={222} cy={84} fill="none" r={4} stroke={design.foreground} />

      {/* Walls, open for the door at the bottom */}
      <Path
        d="M 40 136 H 8 V 8 H 232 V 136 H 80"
        fill="none"
        stroke={design.foreground}
        strokeWidth={4}
      />

      {/* Window above the sink */}
      <Rect
        fill={design.background}
        height={4}
        stroke={design.foreground}
        width={56}
        x={92}
        y={6}
      />

      {/* Door and its swing */}
      <Path
        d="M 40 136 V 96 A 40 40 0 0 1 80 136"
        fill="none"
        stroke={design.mutedForeground}
      />
    </Svg>
  )
}

const looks = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  plan: {
    height: 184,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: design.radiusLarge,
    backgroundColor: design.accent,
  },
  room: {
    flexShrink: 0,
  },
  // Lies over the middle of the drawing.
  roomName: {
    position: 'absolute',
    alignSelf: 'center',
    top: '46%',
    color: design.mutedForeground,
    fontSize: 13,
  },
  toolbar: {
    alignItems: 'center',
  },
})
