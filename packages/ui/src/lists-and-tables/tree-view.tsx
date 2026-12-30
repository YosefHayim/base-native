import { type ReactElement, type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

type BranchLook = Styles['simpleBranch'] | Styles['mediumBranch']

export interface TreeBranch {
  children: readonly TreeBranch[]
  label: string
  mark: string | null
}

export type TreeSize = 'sm' | 'md'

interface TreeViewProps {
  branches: readonly TreeBranch[]
  size: TreeSize
  showConnectors: boolean
  showMarks: boolean
  defaultOpen?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TreeBranchFaceProps {
  branch: TreeBranch
  density: TreeSize
  showsConnectors: boolean
  showsMarks: boolean
  startsOpen: boolean
}

interface TreeBranchPlateProps {
  branchLook: BranchLook
  hasNoChildren: boolean
  isOpen: boolean
  label: string
  mark: string | null
  onPress: () => void
}

interface TreeChevronProps {
  hasNoChildren: boolean
  isOpen: boolean
}

interface TreeMarkProps {
  mark: string | null
}

interface TreeBranchNestProps {
  children: ReactNode
  hasNoChildren: boolean
  isOpen: boolean
  showsConnectors: boolean
}

function TreeChevron({ hasNoChildren, isOpen }: TreeChevronProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  if (hasNoChildren) {
    return <View style={styles.chevronSlot} />
  }

  return (
    <View style={styles.chevronSlot}>
      <View
        accessibilityElementsHidden={true}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={isOpen && styles.chevronOpen}
      >
        <ChevronRightIcon color={design.mutedForeground} width={16} />
      </View>
    </View>
  )
}

function TreeMark({ mark }: TreeMarkProps) {
  const styles = useStyles(createStyles)

  if (mark == null) {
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

function TreeBranchPlate({
  branchLook,
  hasNoChildren,
  isOpen,
  label,
  mark,
  onPress,
}: TreeBranchPlateProps) {
  const styles = useStyles(createStyles)

  if (hasNoChildren) {
    return (
      <View style={branchLook}>
        <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
        <TreeMark mark={mark} />
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
      </View>
    )
  }

  function pickPressLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [branchLook, styles.pressedBranch]
    }

    return branchLook
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-expanded={isOpen}
      onPress={onPress}
      style={pickPressLook}
    >
      <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
      <TreeMark mark={mark} />
      <Text numberOfLines={1} style={styles.label}>
        {label}
      </Text>
    </Pressable>
  )
}

function TreeBranchNest({
  children,
  hasNoChildren,
  isOpen,
  showsConnectors,
}: TreeBranchNestProps) {
  const styles = useStyles(createStyles)

  if (isOpen == false) {
    return null
  }

  if (hasNoChildren) {
    return null
  }

  if (showsConnectors) {
    return (
      <View style={styles.connectedNest}>
        <View style={styles.connector} />
        <View style={styles.nestBranches}>{children}</View>
      </View>
    )
  }

  return <View style={styles.plainNest}>{children}</View>
}

function TreeBranchFace({
  branch,
  density,
  showsConnectors,
  showsMarks,
  startsOpen,
}: TreeBranchFaceProps) {
  const styles = useStyles(createStyles)
  const [isOpen, setIsOpen] = useState(startsOpen)
  const hasNoChildren = branch.children.length == 0
  const branchLook = pickBranchLook(density, styles)
  const shownMark = readShownMark(showsMarks, branch.mark)

  function handleBranchPress() {
    if (hasNoChildren) {
      return
    }

    const nextOpen = isOpen == false

    setIsOpen(nextOpen)
  }

  function showNestedBranch(nestedBranch: TreeBranch) {
    return (
      <TreeBranchFace
        key={nestedBranch.label}
        branch={nestedBranch}
        density={density}
        showsConnectors={showsConnectors}
        showsMarks={showsMarks}
        startsOpen={startsOpen}
      />
    )
  }

  const nestedFaces = branch.children.map(showNestedBranch)

  return (
    <View>
      <TreeBranchPlate
        branchLook={branchLook}
        hasNoChildren={hasNoChildren}
        isOpen={isOpen}
        label={branch.label}
        mark={shownMark}
        onPress={handleBranchPress}
      />

      <TreeBranchNest
        hasNoChildren={hasNoChildren}
        isOpen={isOpen}
        showsConnectors={showsConnectors}
      >
        {nestedFaces}
      </TreeBranchNest>
    </View>
  )
}

export function TreeView({
  branches,
  size,
  showConnectors: showsConnectors,
  showMarks: showsMarks,
  defaultOpen = false,
  style,
  entrance,
}: TreeViewProps): ReactElement {
  const styles = useStyles(createStyles)

  function showBranch(branch: TreeBranch) {
    return (
      <TreeBranchFace
        key={branch.label}
        branch={branch}
        density={size}
        showsConnectors={showsConnectors}
        showsMarks={showsMarks}
        startsOpen={defaultOpen}
      />
    )
  }

  const faces = branches.map(showBranch)

  return (
    <Entrance preset={entrance} style={[styles.tree, style]}>
      {faces}
    </Entrance>
  )
}

const chevronSlotWidth = 16
const platePadding = chevronSlotWidth / 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    tree: {
      alignSelf: 'stretch',
      width: '100%',
    },
    pressedBranch: {
      backgroundColor: design.accent,
    },
    simpleBranch: {
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeightSmall,
      paddingHorizontal: platePadding,
    },
    mediumBranch: {
      borderRadius: design.radiusMedium,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      minHeight: design.controlHeight,
      paddingHorizontal: platePadding,
    },
    chevronSlot: {
      width: chevronSlotWidth,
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
      paddingStart: chevronSlotWidth,
    },
    connectedNest: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    connector: {
      width: 1,
      marginStart: chevronSlotWidth,
      backgroundColor: design.border,
    },
    nestBranches: {
      flex: 1,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickBranchLook(density: TreeSize, styles: Styles): BranchLook {
  switch (density) {
    case 'sm':
      return styles.simpleBranch

    case 'md':
      return styles.mediumBranch
  }
}

function readShownMark(
  showsMarks: boolean,
  mark: string | null,
): string | null {
  if (showsMarks == false) {
    return null
  }

  return mark
}

prepareStyles(createStyles)
