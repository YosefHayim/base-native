// The row of tabs, with the mark or the drop that moves along it.
import { useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useArrowKeys } from '../hooks/use-arrow-keys'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../hooks/use-marker-choices'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { MarkerLane } from '../motion/moving-marker'
import type { MarkerFrame } from '../motion/moving-marker-shape'
import { useIsDropShown } from './tab-drop'
import { TabsLane } from './tabs-lane'
import { pickLaneLook, pickTabsLook } from './tabs-list-look'
import {
  SwipedTabsMarker,
  type TabsListVariant,
  TabsMarker,
} from './tabs-marker'
import type { PageSide, TabListSize } from './tabs-opening'
import { type TabsListProps, type TabsOrientation, useTabs } from './tabs-parts'
import { DrawnInDrop, SharedTabsList } from './tabs-share'

interface TabsRowProps extends TabsListProps {
  variant: TabsListVariant
  listStyle: StyleProp<ViewStyle>
  // The line that the tabs of the line variant stand on.
  baseLineStyle: StyleProp<ViewStyle>
  // The same line before the outline around the open tab is drawn.
  outlineStyle: StyleProp<ViewStyle>
  markerLaneStyle: StyleProp<ViewStyle>
  // What lies behind the tabs. The drop is filled with it.
  dropSurface: ViewStyle['backgroundColor']
}

export function TabsRow({
  children,
  style,
  variant,
  drop: Drop,
  listStyle,
  baseLineStyle,
  outlineStyle,
  markerLaneStyle,
  dropSurface,
}: TabsRowProps) {
  const canShowDrop = useIsDropShown(Drop)
  const isRightToLeft = useRightToLeft()
  const listRef = useRef<ViewInstance>(null)
  const [list, setList] = useState<TabListSize | null>(null)
  const { selectedTab, orientation, swipedTabs, swipePosition, selectTab } =
    useTabs()

  const isInColumn = orientation == 'vertical'
  const isDropShown = canShowDrop && isInColumn == false

  const pageSide = pickPageSide(isInColumn, isRightToLeft)
  const marker = useMarkerChoices({
    value: selectedTab,
    onChoose: selectTab,
    isInColumn,
  })
  const isMarkerReady = marker.goal != null && list != null
  const swipedFrames = readSwipedFrames(swipedTabs, marker)

  useArrowKeys({
    groupRef: listRef,
    stopRole: 'tab',
    axis: pickArrowAxis(orientation),
  })

  function rememberSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setList({ width, height })
    marker.measureAgain()
  }

  const rowStyle = [
    listStyle,
    isInColumn && style,
    isInColumn == false && pickTabsLook(style),
  ]

  // The other direction puts every tab in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  const tabList = (
    <View
      key={String(isRightToLeft)}
      ref={listRef}
      accessibilityRole="tablist"
      aria-orientation={orientation}
      style={rowStyle}
      onLayout={rememberSize}
      {...(isDropShown && marker.touches)}
    >
      {variant == 'line' && <View style={baseLineStyle} />}

      {variant == 'border' && isMarkerReady == false && (
        <View style={[baseLineStyle, outlineStyle]} />
      )}

      {isDropShown == false && marker.goal != null && list != null && (
        <MarkerLane style={markerLaneStyle}>
          {swipedFrames == null && (
            <TabsMarker
              goal={marker.goal}
              list={list}
              pageSide={pageSide}
              variant={variant}
              onMove={marker.followMarker}
            />
          )}

          {swipedFrames != null && (
            <SwipedTabsMarker
              frames={swipedFrames}
              list={list}
              pageSide={pageSide}
              position={swipePosition}
              selectedPage={swipedTabs?.indexOf(selectedTab ?? '') ?? 0}
              variant={variant}
              onMove={marker.followMarker}
            />
          )}
        </MarkerLane>
      )}

      {children}

      {isDropShown && Drop != null && marker.goal != null && list != null && (
        <Drop
          goal={marker.goal}
          row={list}
          rowStyle={rowStyle}
          surface={dropSurface}
          onMove={marker.followMarker}
        >
          <DrawnInDrop value={true}>{children}</DrawnInDrop>
        </Drop>
      )}
    </View>
  )

  return (
    <SharedTabsList value={{ variant, pageSide, marker, isMarkerReady }}>
      {isInColumn && tabList}

      {isInColumn == false && (
        <TabsLane
          hasTray={variant == 'default'}
          openFrame={marker.readFrame(selectedTab ?? '')}
          style={pickLaneLook(style)}
        >
          {tabList}
        </TabsLane>
      )}
    </SharedTabsList>
  )
}

function pickPageSide(isInColumn: boolean, isRightToLeft: boolean): PageSide {
  if (isInColumn == false) {
    return 'below'
  }

  if (isRightToLeft) {
    return 'left'
  }

  return 'right'
}

function pickArrowAxis(orientation: TabsOrientation) {
  if (orientation == 'vertical') {
    return 'down'
  }

  return 'sideways'
}

// The marker follows a finger once every page's tab is measured.
function readSwipedFrames(
  swipedTabs: readonly string[] | null,
  marker: MarkerChoices,
): readonly MarkerFrame[] | null {
  if (swipedTabs == null) {
    return null
  }

  const frames: MarkerFrame[] = []

  for (const tab of swipedTabs) {
    const frame = marker.readFrame(tab)

    if (frame == null) {
      return null
    }

    frames.push(frame)
  }

  return frames
}
