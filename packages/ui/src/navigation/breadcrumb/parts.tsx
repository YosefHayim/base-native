// How a breadcrumb works. How it looks is in breadcrumb.tsx.
import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  type Crumb,
  EARLIER_PAGES_WIDTH,
  EarlierPages,
} from './breadcrumb-earlier'
import { countFoldedCrumbs, guessFoldedCrumbs } from './breadcrumb-fold'
import {
  type BreadcrumbWords,
  englishBreadcrumbWords,
} from './breadcrumb-words'

export interface BreadcrumbProps {
  // From the first page to this one, so the last is where people are.
  crumbs: readonly Crumb[]
  onCrumbPress?: (id: string) => void
  words?: SomeWords<BreadcrumbWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export interface CrumbPlace {
  crumb: Crumb
  // Every crumb but the first one on the line has an arrow before it.
  hasArrow: boolean
  // Its first letter then stands exactly where the page's words start.
  isAtEdge: boolean
  isThisPage: boolean
}

interface BreadcrumbTrailProps extends BreadcrumbProps {
  lineStyle: StyleProp<ViewStyle>
  // Out of sight, the ruler tells how wide every page would like to be.
  rulerStyle: StyleProp<ViewStyle>
  crumbStyle: StyleProp<ViewStyle>
  renderCrumb: (place: CrumbPlace, onPress: (id: string) => void) => ReactNode
  // What a crumb shows, to be measured.
  renderMeasured: (place: CrumbPlace) => ReactNode
}

function ignorePress() {}

export function BreadcrumbTrail({
  crumbs,
  onCrumbPress = ignorePress,
  words: passedWords,
  style,
  entrance,
  lineStyle,
  rulerStyle,
  crumbStyle,
  renderCrumb,
  renderMeasured,
}: BreadcrumbTrailProps) {
  const words = useWords('breadcrumb', englishBreadcrumbWords, passedWords)
  const [roomWidth, setRoomWidth] = useState(0)
  const [widths, setWidths] = useState<Readonly<Record<string, number>>>({})
  const foldedCount = countFolded()
  const shownCrumbs = crumbs.slice(foldedCount)

  function countFolded() {
    const crumbWidths: number[] = []

    for (const [position, crumb] of crumbs.entries()) {
      const width = widths[writeCrumbKey(crumb, position)]

      if (width == null || roomWidth == 0) {
        return guessFoldedCrumbs(crumbs.length)
      }

      crumbWidths.push(width)
    }

    return countFoldedCrumbs({
      crumbWidths,
      roomWidth,
      foldButtonWidth: EARLIER_PAGES_WIDTH,
    })
  }

  function rememberRoom(event: LayoutChangeEvent) {
    setRoomWidth(event.nativeEvent.layout.width)
  }

  function rememberWidth(crumbKey: string, width: number) {
    setWidths(function addWidth(knownWidths) {
      return { ...knownWidths, [crumbKey]: Math.ceil(width) }
    })
  }

  return (
    <Entrance preset={entrance} style={style}>
      <View
        accessibilityLabel={words.breadcrumb}
        aria-label={words.breadcrumb}
        onLayout={rememberRoom}
        role="navigation"
        style={lineStyle}
      >
        <EarlierPages
          crumbs={crumbs}
          foldedCount={foldedCount}
          onCrumbPress={onCrumbPress}
        />

        {shownCrumbs.map(function showCrumb(crumb, position) {
          const place = {
            crumb,
            hasArrow: position > 0,
            isAtEdge: position == 0 && foldedCount == 0,
            isThisPage: position == shownCrumbs.length - 1,
          }

          return renderCrumb(place, onCrumbPress)
        })}
      </View>

      <View
        accessibilityElementsHidden
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={rulerStyle}
      >
        {crumbs.map(function measureCrumb(crumb, position) {
          const crumbKey = writeCrumbKey(crumb, position)
          const place = {
            crumb,
            hasArrow: position > 0,
            isAtEdge: false,
            isThisPage: position == crumbs.length - 1,
          }

          return (
            <View
              key={crumbKey}
              onLayout={function rememberCrumb(event: LayoutChangeEvent) {
                rememberWidth(crumbKey, event.nativeEvent.layout.width)
              }}
              style={crumbStyle}
            >
              {renderMeasured(place)}
            </View>
          )
        })}
      </View>
    </Entrance>
  )
}

// Another name, and the last place with its heavier letters, change the width.
function writeCrumbKey(crumb: Crumb, position: number): string {
  return `${position} ${crumb.id} ${crumb.label}`
}

interface CrumbHereProps {
  children: ReactNode
  style: StyleProp<ViewStyle>
}

// The page people are on. It can't be pressed.
export function CrumbHere({ children, style }: CrumbHereProps) {
  return (
    <View aria-current="page" style={style}>
      {children}
    </View>
  )
}

interface CrumbLinkProps {
  onPress: () => void
  children: (press: { pressed: boolean }) => ReactNode
}

export function CrumbLink({ onPress, children }: CrumbLinkProps) {
  return (
    <Pressable accessibilityRole="link" onPress={onPress}>
      {children}
    </Pressable>
  )
}
