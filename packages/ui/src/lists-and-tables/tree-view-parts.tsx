// How a branch of a tree opens and closes. How it looks is in tree-view.tsx.
import { type ReactNode, useState } from 'react'
import { Pressable, type StyleProp, View, type ViewStyle } from 'react-native'

interface TreeBranchRowProps {
  // What a screen reader calls a branch that opens.
  label: string
  startsOpen: boolean
  // The branches inside this one.
  children: readonly ReactNode[]
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  chevron: ReactNode
  chevronSlotStyle: StyleProp<ViewStyle>
  openChevronStyle: StyleProp<ViewStyle>
  // What follows the chevron.
  face: ReactNode
  nestStyle: StyleProp<ViewStyle>
  // The line beside the branches inside, or null for none.
  connector: ReactNode
  besideConnectorStyle: StyleProp<ViewStyle>
}

export function TreeBranchRow({
  label,
  startsOpen,
  children,
  style,
  pressedStyle,
  chevron,
  chevronSlotStyle,
  openChevronStyle,
  face,
  nestStyle,
  connector,
  besideConnectorStyle,
}: TreeBranchRowProps) {
  const [isOpen, setIsOpen] = useState(startsOpen)
  const hasNoChildren = children.length == 0

  function toggleBranch() {
    setIsOpen(isOpen == false)
  }

  function pickPressLook({ pressed }: { pressed: boolean }) {
    if (pressed) {
      return [style, pressedStyle]
    }

    return style
  }

  function showPlate() {
    if (hasNoChildren) {
      return (
        <View style={style}>
          <View style={chevronSlotStyle} />
          {face}
        </View>
      )
    }

    return (
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={toggleBranch}
        style={pickPressLook}
      >
        <View style={chevronSlotStyle}>
          <View
            accessibilityElementsHidden={true}
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={isOpen && openChevronStyle}
          >
            {chevron}
          </View>
        </View>
        {face}
      </Pressable>
    )
  }

  function showNest() {
    if (isOpen == false || hasNoChildren) {
      return null
    }

    if (connector == null) {
      return <View style={nestStyle}>{children}</View>
    }

    return (
      <View style={nestStyle}>
        {connector}
        <View style={besideConnectorStyle}>{children}</View>
      </View>
    )
  }

  return (
    <View>
      {showPlate()}
      {showNest()}
    </View>
  )
}
