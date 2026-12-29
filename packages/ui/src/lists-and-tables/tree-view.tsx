import { type ReactElement, type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { ChevronRightMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'

type BranchLook = Looks['simpleBranch'] | Looks['mediumBranch']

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
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isLeaf = hasNoChildren

  if (isLeaf) {
    return <View style={looks.chevronSlot} />
  }

  const chevronLook = pickChevronLook(isOpen, looks)

  return (
    <View style={looks.chevronSlot}>
      <View
        accessibilityElementsHidden={true}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={chevronLook}
      >
        <ChevronRightMark color={design.mutedForeground} />
      </View>
    </View>
  )
}

function TreeMark({ mark }: TreeMarkProps) {
  const looks = useLooks(describeLooks)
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
  const looks = useLooks(describeLooks)
  const isLeaf = hasNoChildren

  if (isLeaf) {
    return (
      <View style={branchLook}>
        <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
        <TreeMark mark={mark} />
        <Text numberOfLines={1} style={looks.label}>
          {label}
        </Text>
      </View>
    )
  }

  function pickPressLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [branchLook, looks.pressedBranch]
    }

    return branchLook
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      onPress={onPress}
      style={pickPressLook}
    >
      <TreeChevron hasNoChildren={hasNoChildren} isOpen={isOpen} />
      <TreeMark mark={mark} />
      <Text numberOfLines={1} style={looks.label}>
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
  const looks = useLooks(describeLooks)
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
  const looks = useLooks(describeLooks)
  const [isOpen, setIsOpen] = useState(startsOpen)
  const hasNoChildren = branch.children.length == 0
  const branchLook = pickBranchLook(density, looks)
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
  size,
  showConnectors: showsConnectors,
  showMarks: showsMarks,
  defaultOpen = false,
  style,
  entrance,
}: TreeViewProps): ReactElement {
  const looks = useLooks(describeLooks)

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
    <Entrance preset={entrance} style={[looks.tree, style]}>
      {faces}
    </Entrance>
  )
}

const chevronSlotWidth = 16
const hairline = 1
const platePadding = chevronSlotWidth / 2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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
      width: hairline,
      marginStart: chevronSlotWidth,
      backgroundColor: design.border,
    },
    nestBranches: {
      flex: 1,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickBranchLook(density: TreeSize, looks: Looks): BranchLook {
  switch (density) {
    case 'sm':
      return looks.simpleBranch

    case 'md':
      return looks.mediumBranch
  }
}

function pickChevronLook(isOpen: boolean, looks: Looks): StyleProp<ViewStyle> {
  const isClosed = isOpen == false

  if (isClosed) {
    return null
  }

  return looks.chevronOpen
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

prepareLooks(describeLooks)
