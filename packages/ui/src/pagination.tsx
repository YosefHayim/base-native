import type { ReactNode } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const linkBorderWidth = 1

type PaginationLinkSize = 'icon' | 'default'

const looks = StyleSheet.create({
  pagination: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  link: {
    height: theme.controlHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusMedium,
  },
  sizeIcon: {
    width: theme.controlHeight,
  },
  sizeDefault: {
    paddingHorizontal: theme.buttonPaddingHorizontal,
  },
  outline: {
    backgroundColor: theme.background,
    borderWidth: linkBorderWidth,
    borderColor: theme.border,
  },
  ghost: {
    backgroundColor: theme.transparent,
  },
  label: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  ellipsis: {
    width: theme.controlHeight,
    height: theme.controlHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

function pickLinkSize(size: PaginationLinkSize): ViewStyle {
  switch (size) {
    case 'icon':
      return looks.sizeIcon

    case 'default':
      return looks.sizeDefault
  }
}

function pickLinkPlate(isSelected: boolean): ViewStyle {
  const isOutline = isSelected

  if (isOutline) {
    return looks.outline
  }

  return looks.ghost
}

interface PaginationFaceProps {
  children: ReactNode
}

function PaginationFace({ children }: PaginationFaceProps) {
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return null
  }

  const isStringLabel = typeof children == 'string'

  if (isStringLabel) {
    return <Text style={looks.label}>{children}</Text>
  }

  return children
}

interface PaginationStepFaceProps {
  children: ReactNode
  fallback: string
}

function PaginationStepFace({ children, fallback }: PaginationStepFaceProps) {
  const isChildrenMissing = children == null

  if (isChildrenMissing) {
    return <Text style={looks.label}>{fallback}</Text>
  }

  return <PaginationFace>{children}</PaginationFace>
}

interface PaginationControlProps {
  children: ReactNode
  onPress: (() => void) | undefined
  isSelected: boolean
  size: PaginationLinkSize
  style: StyleProp<ViewStyle> | undefined
  accessibilityLabel?: string
}

function PaginationControl({
  children,
  onPress,
  isSelected,
  size,
  style,
  accessibilityLabel,
}: PaginationControlProps) {
  const plate = pickLinkPlate(isSelected)
  const sizeLook = pickLinkSize(size)
  const linkLook = [looks.link, sizeLook, plate, style]

  function handleLinkPress() {
    const isMissingPress = onPress == null

    if (isMissingPress) {
      return
    }

    onPress()
  }

  const isLabelMissing = accessibilityLabel == null

  if (isLabelMissing) {
    return (
      <Pressable
        accessibilityRole="link"
        accessibilityState={{ selected: isSelected }}
        onPress={handleLinkPress}
        style={linkLook}
      >
        {children}
      </Pressable>
    )
  }

  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="link"
      accessibilityState={{ selected: isSelected }}
      onPress={handleLinkPress}
      style={linkLook}
    >
      {children}
    </Pressable>
  )
}

interface PaginationProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Pagination({ children, style }: PaginationProps) {
  return (
    <View
      accessibilityLabel="pagination"
      role="navigation"
      style={[looks.pagination, style]}
    >
      {children}
    </View>
  )
}

interface PaginationContentProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function PaginationContent({ children, style }: PaginationContentProps) {
  return <View style={[looks.content, style]}>{children}</View>
}

interface PaginationItemProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function PaginationItem({ children, style }: PaginationItemProps) {
  const isStyleMissing = style == null

  if (isStyleMissing) {
    return <View>{children}</View>
  }

  return <View style={style}>{children}</View>
}

interface PaginationLinkProps {
  children?: ReactNode
  onPress?: () => void
  isActive?: boolean
  size?: PaginationLinkSize
  style?: StyleProp<ViewStyle>
}

export function PaginationLink({
  children,
  onPress,
  isActive,
  size = 'icon',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true

  return (
    <PaginationControl
      isSelected={isSelected}
      onPress={onPress}
      size={size}
      style={style}
    >
      <PaginationFace>{children}</PaginationFace>
    </PaginationControl>
  )
}

export function PaginationPrevious({
  children,
  onPress,
  isActive,
  size = 'default',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true

  return (
    <PaginationControl
      accessibilityLabel="Go to previous page"
      isSelected={isSelected}
      onPress={onPress}
      size={size}
      style={style}
    >
      <PaginationStepFace fallback="‹ Previous">{children}</PaginationStepFace>
    </PaginationControl>
  )
}

export function PaginationNext({
  children,
  onPress,
  isActive,
  size = 'default',
  style,
}: PaginationLinkProps) {
  const isSelected = isActive == true

  return (
    <PaginationControl
      accessibilityLabel="Go to next page"
      isSelected={isSelected}
      onPress={onPress}
      size={size}
      style={style}
    >
      <PaginationStepFace fallback="Next ›">{children}</PaginationStepFace>
    </PaginationControl>
  )
}

interface PaginationEllipsisProps {
  style?: StyleProp<ViewStyle>
}

export function PaginationEllipsis({ style }: PaginationEllipsisProps) {
  const ellipsisMark = '…'

  return (
    <View
      accessibilityLabel="More pages"
      accessible={true}
      style={[looks.ellipsis, style]}
    >
      <Text style={looks.label}>{ellipsisMark}</Text>
    </View>
  )
}
