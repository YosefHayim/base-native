import { StyleSheet } from 'react-native'

import { UnreadCount } from '../buttons/unread-count'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { areOnlyWords, readPlainWords } from '../words-and-labels/plain-words'
import { Text } from '../words-and-labels/text'
import { TabButton, useTabPlace } from './tabs-button'
import { type TabsListVariant, UNDERLINE_WIDTH } from './tabs-marker'
import { OUTLINE_WIDTH, readTabCorner, TRAY_EDGE } from './tabs-open-tab'
import { TabPanel } from './tabs-panel'
import {
  type TabsContentProps,
  type TabsListProps,
  type TabsProps,
  type TabsTriggerProps,
  useIsInColumn,
} from './tabs-parts'
import { TabsRoot } from './tabs-root'
import { TabsRow } from './tabs-row'

export {
  isTriggerSelected,
  type TabsListState,
  type TabsState,
} from './tabs-parts'

export function Tabs({
  style,
  orientation = 'horizontal',
  ...settings
}: TabsProps) {
  const styles = useStyles(createStyles)

  return (
    <TabsRoot
      {...settings}
      orientation={orientation}
      style={[
        styles.tabs,
        orientation == 'vertical' && styles.tabsBesidePage,
        style,
      ]}
      contentType={TabsContent}
      wordsStyle={styles.panelWords}
    />
  )
}

export function TabsList({ variant = 'default', ...settings }: TabsListProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isInColumn = useIsInColumn()

  return (
    <TabsRow
      {...settings}
      variant={variant}
      listStyle={[
        styles.list,
        variant == 'default' && styles.tray,
        variant == 'border' && styles.linedList,
        isBareVariant(variant) && styles.bareList,
        (variant == 'gray' || variant == 'brand') && styles.plates,
        isInColumn && styles.listInColumn,
        isInColumn && variant == 'default' && styles.trayInColumn,
        isInColumn && variant == 'border' && styles.linedListInColumn,
      ]}
      baseLineStyle={[styles.baseLine, isInColumn && styles.baseLineBesidePage]}
      outlineStyle={[
        styles.stillOutline,
        isInColumn && styles.stillOutlineBesidePage,
      ]}
      markerLaneStyle={styles.markerLane}
      dropSurface={pickDropSurface(variant, design)}
    />
  )
}

export function TabsTrigger(settings: TabsTriggerProps) {
  const styles = useStyles(createStyles)
  const { value, children, count = null, hasDot = false } = settings
  const { variant, isInColumn, isUnderMarker } = useTabPlace(value)
  const isBare = isBareVariant(variant)
  const hasOnlyWords = areOnlyWords(children)

  return (
    <TabButton
      {...settings}
      shownWords={readPlainWords(children)}
      look={[
        styles.trigger,
        isBare && styles.bareTrigger,
        isInColumn && styles.triggerInColumn,
        isInColumn && isBare && styles.bareTriggerInColumn,
      ]}
      pressedStyle={styles.pressedTrigger}
      disabledStyle={styles.disabledTrigger}
    >
      {hasOnlyWords && (
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            isUnderMarker && styles.openLabel,
            isUnderMarker && variant == 'brand' && styles.brandLabel,
          ]}
        >
          {children}
        </Text>
      )}

      {hasOnlyWords == false && children}

      <UnreadCount count={count} hasDot={hasDot} variant="quiet" />
    </TabButton>
  )
}

export function TabsContent({ style, ...settings }: TabsContentProps) {
  const styles = useStyles(createStyles)
  const isInColumn = useIsInColumn()

  return (
    <TabPanel
      {...settings}
      style={[isInColumn && styles.panelBesideTabs, style]}
      wordsStyle={styles.panelWords}
    />
  )
}

// Only words, without a plate or a tray. They start where the page starts.
function isBareVariant(variant: TabsListVariant): boolean {
  return variant == 'line' || variant == 'underline' || variant == 'minimal'
}

// The drop is filled with what lies behind the tabs, so they don't show twice.
function pickDropSurface(variant: TabsListVariant, design: Design) {
  if (variant == 'default') {
    return design.secondary
  }

  if (variant == 'brand') {
    return design.primary
  }

  return design.background
}

const WORD_GAP = 20

function createStyles(design: Design) {
  const tabCorner = readTabCorner(design)

  const styles = StyleSheet.create({
    tabs: {
      gap: design.actionGap,
      minWidth: 0,
    },
    tabsBesidePage: {
      columnGap: design.dialogGap,
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    panelBesideTabs: {
      flex: 1,
      minWidth: 0,
    },
    panelWords: {
      color: design.foreground,
      fontSize: design.bodySize,
    },
    list: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    listInColumn: {
      flexGrow: 0,
      flexDirection: 'column',
      rowGap: 0,
    },
    tray: {
      paddingHorizontal: TRAY_EDGE,
      backgroundColor: design.secondary,
      borderRadius: design.radiusLarge,
    },
    trayInColumn: {
      paddingHorizontal: 0,
      paddingVertical: TRAY_EDGE,
    },
    // Room for the foot of the first and the last tab.
    linedList: {
      paddingHorizontal: tabCorner,
    },
    linedListInColumn: {
      paddingHorizontal: 0,
      paddingVertical: tabCorner,
    },
    bareList: {
      gap: WORD_GAP,
    },
    plates: {
      gap: TRAY_EDGE,
    },
    markerLane: {
      alignItems: 'stretch',
      justifyContent: 'flex-start',
    },
    baseLine: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 0,
      height: UNDERLINE_WIDTH,
      backgroundColor: design.border,
    },
    baseLineBesidePage: {
      start: 'auto',
      top: 0,
      height: 'auto',
      width: UNDERLINE_WIDTH,
    },
    stillOutline: {
      height: OUTLINE_WIDTH,
      backgroundColor: design.foreground,
    },
    stillOutlineBesidePage: {
      height: 'auto',
      width: OUTLINE_WIDTH,
    },
    trigger: {
      flexGrow: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusMedium,
      // The list cuts off what stands out, so the ring of the keyboard is inside.
      outlineOffset: -2,
    },
    triggerInColumn: {
      flexGrow: 0,
      justifyContent: 'flex-start',
    },
    bareTrigger: {
      flexGrow: 0,
      paddingHorizontal: 0,
    },
    bareTriggerInColumn: {
      paddingEnd: design.dialogGap,
    },
    pressedTrigger: {
      opacity: 0.6,
    },
    disabledTrigger: {
      opacity: design.disabledOpacity,
    },
    label: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      // One line that may end in dots cuts off a g that hangs lower than this.
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    openLabel: {
      color: design.foreground,
    },
    brandLabel: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
