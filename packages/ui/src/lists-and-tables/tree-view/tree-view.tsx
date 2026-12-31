import type { ReactElement, ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import { TreeBranchRow } from './parts'

export interface TreeBranch {
  children?: readonly TreeBranch[]
  label: string
  // A small letter before the label.
  mark?: string | null
}

export type TreeSize = 'sm' | 'md'

interface TreeViewProps {
  branches: readonly TreeBranch[]
  size?: TreeSize
  showConnectors?: boolean
  showMarks?: boolean
  defaultOpen?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function TreeView({
  branches,
  size = 'md',
  showConnectors = false,
  showMarks = true,
  defaultOpen = false,
  style,
  entrance,
}: TreeViewProps): ReactElement {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const branchSizes = { sm: styles.smallBranch, md: styles.mediumBranch }
  let nestStyle: StyleProp<ViewStyle> = styles.plainNest
  let connector: ReactNode = null

  if (showConnectors) {
    nestStyle = styles.connectedNest
    connector = <View style={styles.connector} />
  }

  function showMark({ mark }: TreeBranch) {
    if (showMarks == false || mark == null) {
      return null
    }

    return (
      <View style={styles.mark}>
        <Text
          accessibilityElementsHidden={true}
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          style={styles.markLetter}
        >
          {mark}
        </Text>
      </View>
    )
  }

  function showBranch(branch: TreeBranch) {
    const innerBranches = branch.children ?? []

    return (
      <TreeBranchRow
        key={branch.label}
        label={branch.label}
        startsOpen={defaultOpen}
        style={[styles.branch, branchSizes[size]]}
        pressedStyle={styles.pressedBranch}
        chevron={
          <ChevronRightIcon color={design.mutedForeground} width={CHEVRON} />
        }
        chevronSlotStyle={styles.chevronSlot}
        openChevronStyle={styles.chevronOpen}
        face={
          <>
            {showMark(branch)}
            <Text numberOfLines={1} style={styles.label}>
              {branch.label}
            </Text>
          </>
        }
        nestStyle={nestStyle}
        connector={connector}
        besideConnectorStyle={styles.besideConnector}
      >
        {innerBranches.map(showBranch)}
      </TreeBranchRow>
    )
  }

  return (
    <Entrance preset={entrance} style={[styles.tree, style]}>
      {branches.map(showBranch)}
    </Entrance>
  )
}

// The width of the chevron. Each level steps in by it.
const CHEVRON = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tree: {
      alignSelf: 'stretch',
      width: '100%',
    },
    branch: {
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: CHEVRON / 2,
    },
    smallBranch: {
      minHeight: design.controlHeightSmall,
    },
    mediumBranch: {
      minHeight: design.controlHeight,
    },
    pressedBranch: {
      backgroundColor: design.accent,
    },
    chevronSlot: {
      width: CHEVRON,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chevronOpen: {
      transform: [{ rotate: '90deg' }],
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    mark: {
      width: design.controlHeightExtraSmall,
      height: design.controlHeightExtraSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    markLetter: {
      color: design.secondaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    plainNest: {
      paddingStart: CHEVRON,
    },
    connectedNest: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    connector: {
      width: 1,
      marginStart: CHEVRON,
      backgroundColor: design.border,
    },
    besideConnector: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
