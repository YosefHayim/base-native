import { type ReactElement, type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type BranchLook =
  | (typeof looks)['simpleBranch']
  | (typeof looks)['mediumBranch']

export interface TreeBranch {
  children: readonly TreeBranch[]
  label: string
  mark: string | null
}

export type TreeDensity = 'simple' | 'medium'

interface TreeViewProps {
  branches: readonly TreeBranch[]
  density: TreeDensity
  showsConnectors: boolean
  showsMarks: boolean
  startsOpen?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TreeBranchFaceProps {
  branch: TreeBranch
  density: TreeDensity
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
  const isLeaf = hasNoChildren

  if (isLeaf) {
    return <View style={looks.chevronSlot} />
  }

  const chevronLook = pickChevronLook(isOpen)

  return (
    <View style={looks.chevronSlot}>
      <Text
        accessibilityElementsHidden={true}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={chevronLook}
      >
        ›
      </Text>
    </View>
  )
}

function TreeMark({ mark }: TreeMarkProps) {
  const isMarkMissing = mark == null

  if (isMarkMissing) {
    return null
  }

  return (
    <View style={looks.mark}>
      <Text
        accessibilityElementsHidden={true}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={looks.markLetter}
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
  const isLeaf = hasNoChildren

  if (isLeaf) {
    return (
      <View style={branchLook}>
        <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
        <TreeMark mark={mark} />
        <Text style={looks.label}>{label}</Text>
      </View>
    )
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      onPress={onPress}
      style={branchLook}
    >
      <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
      <TreeMark mark={mark} />
      <Text style={looks.label}>{label}</Text>
    </Pressable>
  )
}

function TreeBranchNest({
  children,
  hasNoChildren,
  isOpen,
  showsConnectors,
}: TreeBranchNestProps) {
  const isClosed = isOpen == false

  if (isClosed) {
    return null
  }

  const isEmpty = hasNoChildren

  if (isEmpty) {
    return null
  }

  const drawsLine = showsConnectors

  if (drawsLine) {
    return (
      <View style={looks.connectedNest}>
        <View style={looks.connector} />
        <View style={looks.nestBranches}>{children}</View>
      </View>
    )
  }

  return <View style={looks.plainNest}>{children}</View>
}

function TreeBranchFace({
  branch,
  density,
  showsConnectors,
  showsMarks,
  startsOpen,
}: TreeBranchFaceProps) {
  const [isOpen, setIsOpen] = useState(startsOpen)
  const hasNoChildren = branch.children.length == 0
  const branchLook = pickBranchLook(density)
  const shownMark = readShownMark(showsMarks, branch.mark)

  function handleBranchPress() {
    const isLeaf = hasNoChildren

    if (isLeaf) {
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
  density,
  showsConnectors,
  showsMarks,
  startsOpen = false,
  style,
  entrance = 'rise',
}: TreeViewProps): ReactElement {
  function showBranch(branch: TreeBranch) {
    return (
      <TreeBranchFace
        key={branch.label}
        branch={branch}
        density={density}
        showsConnectors={showsConnectors}
        showsMarks={showsMarks}
        startsOpen={startsOpen}
      />
    )
  }

  const faces = branches.map(showBranch)

  return (
    <Entrance preset={entrance} style={[looks.tree, style]}>
      <View style={[looks.tree, style]}>{faces}</View>
    </Entrance>
  )
}

const chevronSlotWidth = 16
const hairline = 1
const platePadding = chevronSlotWidth / 2

const looks = StyleSheet.create({
  tree: {
    alignSelf: 'stretch',
    width: '100%',
  },
  simpleBranch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    minHeight: theme.controlHeightSmall,
    paddingHorizontal: platePadding,
  },
  mediumBranch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    minHeight: theme.controlHeight,
    paddingHorizontal: platePadding,
  },
  chevronSlot: {
    width: chevronSlotWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chevron: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  chevronOpen: {
    transform: [{ rotate: '90deg' }],
  },
  label: {
    flexShrink: 1,
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  mark: {
    width: theme.controlHeightExtraSmall,
    height: theme.controlHeightExtraSmall,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  markLetter: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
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
    width: hairline,
    marginStart: chevronSlotWidth,
    backgroundColor: theme.border,
  },
  nestBranches: {
    flex: 1,
  },
})

function pickBranchLook(density: TreeDensity): BranchLook {
  switch (density) {
    case 'simple':
      return looks.simpleBranch

    case 'medium':
      return looks.mediumBranch
  }
}

function pickChevronLook(isOpen: boolean): StyleProp<TextStyle> {
  const isClosed = isOpen == false

  if (isClosed) {
    return looks.chevron
  }

  return [looks.chevron, looks.chevronOpen]
}

function readShownMark(
  showsMarks: boolean,
  mark: string | null,
): string | null {
  const hidesMarks = showsMarks == false

  if (hidesMarks) {
    return null
  }

  return mark
}
