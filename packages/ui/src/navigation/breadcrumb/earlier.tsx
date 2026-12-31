import { useRef, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { ChevronLeftIcon } from '../../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'
import { englishBreadcrumbWords } from './words'

export interface Crumb {
  id: string
  label: string
  // Shown beside the page in the open list, such as "48 files".
  detail?: string
}

interface EarlierPagesProps {
  // The whole way. The last one is this page.
  crumbs: readonly Crumb[]
  foldedCount: number
  onCrumbPress: (id: string) => void
}

export const EARLIER_PAGES_WIDTH = 44

// The pages that don't fit, laid on each other. A press fans them out into the
// whole way down to this page. Only one page above needs no list: it is the way
// back.
export function EarlierPages({
  crumbs,
  foldedCount,
  onCrumbPress,
}: EarlierPagesProps) {
  const styles = useStyles(createStyles)
  const { rows } = useStyles(describePanelLooks)
  const words = useWords('breadcrumb', englishBreadcrumbWords)
  const buttonRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [firstCrumb] = crumbs

  if (foldedCount == 0 || firstCrumb == null) {
    return null
  }

  if (crumbs.length == 2) {
    return <WayBack crumb={firstCrumb} onPress={onCrumbPress} />
  }

  function open() {
    setIsOpen(true)
  }

  function close() {
    setIsOpen(false)
  }

  function showFace({ pressed }: PressableStateCallbackType) {
    return (
      <View style={styles.pile}>
        {foldedCount > 2 && <View style={[styles.edge, styles.lowestEdge]} />}
        {foldedCount > 1 && <View style={styles.edge} />}

        <View
          style={[styles.plate, (pressed || isOpen) && styles.platePressed]}
        >
          <Text style={styles.count}>{foldedCount}</Text>
        </View>
      </View>
    )
  }

  return (
    <>
      <Pressable
        accessibilityLabel={words.earlierPages(foldedCount)}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={open}
        ref={buttonRef}
        style={styles.button}
      >
        {showFace}
      </Pressable>

      <FloatingPanel
        align="start"
        anchorRef={buttonRef}
        canShrink
        isOpen={isOpen}
        keys="menu"
        label={words.breadcrumb}
        leastWidth={LEAST_WIDTH}
        mostWidth={MOST_WIDTH}
        onClose={close}
        role="menu"
        scrolls
        style={rows}
      >
        {crumbs.map(function showPage(crumb, position) {
          return (
            <PageRow
              crumb={crumb}
              isFirst={position == 0}
              isThisPage={position == crumbs.length - 1}
              key={crumb.id}
              onChoose={function goToPage(id) {
                close()
                onCrumbPress(id)
              }}
              onStay={close}
            />
          )
        })}
      </FloatingPanel>
    </>
  )
}

interface PageRowProps {
  crumb: Crumb
  isFirst: boolean
  isThisPage: boolean
  onChoose: (id: string) => void
  onStay: () => void
}

function PageRow({
  crumb,
  isFirst,
  isThisPage,
  onChoose,
  onStay,
}: PageRowProps) {
  const styles = useStyles(createStyles)

  function choose() {
    if (isThisPage) {
      onStay()
      return
    }

    onChoose(crumb.id)
  }

  return (
    <PanelRow
      isChosen={isThisPage}
      onPress={choose}
      role="menuitemradio"
      style={styles.row}
    >
      <View style={styles.rail}>
        <View style={[styles.railHalf, isFirst && styles.railGone]} />
        <View style={[styles.dot, isThisPage && styles.dotHere]} />
        <View style={[styles.railHalf, isThisPage && styles.railGone]} />
      </View>

      <Text
        numberOfLines={2}
        style={[styles.page, isThisPage && styles.pageHere]}
      >
        {crumb.label}
      </Text>

      {crumb.detail != null && (
        <Text style={styles.detail}>{crumb.detail}</Text>
      )}
    </PanelRow>
  )
}

interface WayBackProps {
  crumb: Crumb
  onPress: (id: string) => void
}

function WayBack({ crumb, onPress }: WayBackProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  function goBack() {
    onPress(crumb.id)
  }

  return (
    <Pressable
      accessibilityLabel={crumb.label}
      accessibilityRole="link"
      onPress={goBack}
      style={styles.button}
    >
      {function showFace({ pressed }) {
        return (
          <View style={styles.pile}>
            <View style={[styles.plate, pressed && styles.platePressed]}>
              {isRightToLeft && <ChevronRightIcon width={16} />}
              {isRightToLeft == false && <ChevronLeftIcon width={16} />}
            </View>
          </View>
        )
      }}
    </Pressable>
  )
}

const LEAST_WIDTH = 220
const MOST_WIDTH = 320
const PLATE_SIDE = 28
const EDGE_STEP = 3
const RAIL_WIDTH = 1.5
const DOT_SIDE = 8

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      width: EARLIER_PAGES_WIDTH,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pile: {
      width: PLATE_SIDE,
      height: PLATE_SIDE,
    },
    plate: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.switchTrack,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    platePressed: {
      backgroundColor: design.secondary,
    },
    // A lower page looks out behind the upper one, a little smaller.
    edge: {
      position: 'absolute',
      top: EDGE_STEP,
      bottom: EDGE_STEP,
      start: -EDGE_STEP,
      width: PLATE_SIDE / 2,
      borderWidth: 1,
      borderColor: design.switchTrack,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    lowestEdge: {
      top: EDGE_STEP * 2,
      bottom: EDGE_STEP * 2,
      start: -EDGE_STEP * 2,
    },
    count: {
      color: design.foreground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 16,
    },
    // The line runs through the whole row, so that the rows join into one way.
    row: {
      gap: 10,
      minHeight: 44,
      paddingVertical: 0,
    },
    rail: {
      alignSelf: 'stretch',
      width: DOT_SIDE,
      alignItems: 'center',
    },
    railHalf: {
      flex: 1,
      width: RAIL_WIDTH,
      backgroundColor: design.border,
    },
    railGone: {
      backgroundColor: design.transparent,
    },
    dot: {
      width: DOT_SIDE,
      height: DOT_SIDE,
      borderWidth: RAIL_WIDTH,
      borderColor: design.mutedForeground,
      borderRadius: DOT_SIDE / 2,
    },
    dotHere: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    page: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.35,
    },
    pageHere: {
      fontWeight: '600',
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
