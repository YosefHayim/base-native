import { Children, type ReactNode, useState } from 'react'
import {
  Image,
  type ImageStyle,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

type AvatarSize = 'default' | 'sm' | 'lg'

export function pickAvatarSize(size: AvatarSize): number {
  switch (size) {
    case 'default':
      return theme.controlHeightSmall

    case 'sm':
      return theme.controlHeightExtraSmall

    case 'lg':
      return theme.controlHeightLarge
  }
}

const CIRCLE_DIVISOR = 2

interface AvatarProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  size?: AvatarSize
  entrance?: EntrancePreset
}

interface AvatarImageProps {
  src: string
  alt?: string
  style?: StyleProp<ImageStyle>
}

interface AvatarFallbackProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AvatarBadgeProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AvatarGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface AvatarGroupCountProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface PictureProps {
  src: string
  style: StyleProp<ImageStyle>
  onError: () => void
  onLoad: () => void
}

interface LabeledPictureProps {
  src: string
  alt: string
  style: StyleProp<ImageStyle>
  onError: () => void
  onLoad: () => void
}

interface LettersProps {
  children: ReactNode
  look: StyleProp<TextStyle>
}

const imageLayer = 1
const ringLayer = 2
const badgeLayer = 3
const hiddenOpacity = 0
const defaultAvatarPixels = pickAvatarSize('default')
const smallAvatarPixels = pickAvatarSize('sm')
const largeAvatarPixels = pickAvatarSize('lg')
const avatarRadius = largeAvatarPixels / CIRCLE_DIVISOR

const looks = StyleSheet.create({
  avatar: {
    flexShrink: 0,
    position: 'relative',
  },
  sizeDefault: {
    width: defaultAvatarPixels,
    height: defaultAvatarPixels,
  },
  sizeSmall: {
    width: smallAvatarPixels,
    height: smallAvatarPixels,
  },
  sizeLarge: {
    width: largeAvatarPixels,
    height: largeAvatarPixels,
  },
  image: {
    ...StyleSheet.absoluteFill,
    zIndex: imageLayer,
    overflow: 'hidden',
    borderRadius: avatarRadius,
  },
  imageHidden: {
    opacity: hiddenOpacity,
  },
  fallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: avatarRadius,
    backgroundColor: theme.secondary,
  },
  ring: {
    ...StyleSheet.absoluteFill,
    zIndex: ringLayer,
    pointerEvents: 'none',
    borderRadius: avatarRadius,
    borderColor: theme.background,
    // switchInset is the only 2px token. It is the ring between overlapping avatars.
    borderWidth: theme.switchInset,
  },
  letters: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    end: 0,
    zIndex: badgeLayer,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    width: theme.switchThumb,
    height: theme.switchThumb,
    borderRadius: theme.switchThumb / CIRCLE_DIVISOR,
    backgroundColor: theme.primary,
    borderColor: theme.background,
    borderWidth: theme.switchInset,
  },
  badgeMark: {
    color: theme.primaryForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
    textAlignVertical: 'center',
    includeFontPadding: false,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overlap: {
    marginStart: -theme.actionGap,
    flexShrink: 0,
  },
  count: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderRadius: avatarRadius,
    backgroundColor: theme.secondary,
    borderColor: theme.background,
    borderWidth: theme.switchInset,
  },
})

function joinViewLook(
  look: StyleProp<ViewStyle>,
  extra: StyleProp<ViewStyle> | undefined,
): StyleProp<ViewStyle> {
  const isExtraMissing = extra == null

  if (isExtraMissing) {
    return look
  }

  return [look, extra]
}

function joinImageLook(
  look: StyleProp<ImageStyle>,
  extra: StyleProp<ImageStyle> | undefined,
): StyleProp<ImageStyle> {
  const isExtraMissing = extra == null

  if (isExtraMissing) {
    return look
  }

  return [look, extra]
}

function pickAvatarPlate(size: AvatarSize): ViewStyle {
  switch (size) {
    case 'default':
      return looks.sizeDefault

    case 'sm':
      return looks.sizeSmall

    case 'lg':
      return looks.sizeLarge
  }
}

function readPictureStyle(
  isStillLoading: boolean,
  extra: StyleProp<ImageStyle> | undefined,
) {
  const shown = joinImageLook(looks.image, extra)

  const isWaiting = isStillLoading

  if (isWaiting) {
    return joinImageLook(shown, looks.imageHidden)
  }

  return shown
}

function shiftLaterAvatar(child: ReactNode, index: number) {
  const isFirst = index == 0

  if (isFirst) {
    return child
  }

  return <View style={looks.overlap}>{child}</View>
}

function Letters({ children, look }: LettersProps) {
  const isStringChild = typeof children == 'string'

  if (isStringChild) {
    return <Text style={look}>{children}</Text>
  }

  return children
}

function Picture({ src, style, onError, onLoad }: PictureProps) {
  const picture = { uri: src }

  return (
    <Image
      resizeMode="cover"
      source={picture}
      style={style}
      onError={onError}
      onLoad={onLoad}
    />
  )
}

function LabeledPicture({
  src,
  alt,
  style,
  onError,
  onLoad,
}: LabeledPictureProps) {
  const picture = { uri: src }

  return (
    <Image
      accessibilityLabel={alt}
      resizeMode="cover"
      source={picture}
      style={style}
      onError={onError}
      onLoad={onLoad}
    />
  )
}

export function Avatar({
  children,
  style,
  size = 'default',
  entrance = 'rise',
}: AvatarProps) {
  const chosenSize = pickAvatarPlate(size)
  const avatarLook = joinViewLook([looks.avatar, chosenSize], style)

  return (
    <Entrance preset={entrance} style={[looks.avatar, chosenSize]}>
      <View style={avatarLook}>
        {children}
        <View style={looks.ring} />
      </View>
    </Entrance>
  )
}

export function AvatarImage({ src, alt, style }: AvatarImageProps) {
  const [hasFailed, setHasFailed] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)

  function handleImageError() {
    setHasFailed(true)
  }

  function handleImageLoad() {
    setHasLoaded(true)
  }

  const isHidden = hasFailed

  if (isHidden) {
    return null
  }

  const isStillLoading = hasLoaded == false
  const pictureStyle = readPictureStyle(isStillLoading, style)

  const isAltMissing = alt == null

  if (isAltMissing) {
    return (
      <Picture
        src={src}
        style={pictureStyle}
        onError={handleImageError}
        onLoad={handleImageLoad}
      />
    )
  }

  return (
    <LabeledPicture
      alt={alt}
      src={src}
      style={pictureStyle}
      onError={handleImageError}
      onLoad={handleImageLoad}
    />
  )
}

export function AvatarFallback({ children, style }: AvatarFallbackProps) {
  const fallbackLook = joinViewLook(looks.fallback, style)

  return (
    <View style={fallbackLook}>
      <Letters look={looks.letters}>{children}</Letters>
    </View>
  )
}

export function AvatarBadge({ children, style }: AvatarBadgeProps) {
  const badgeLook = joinViewLook(looks.badge, style)

  const isChildMissing = children == null

  if (isChildMissing) {
    return <View style={badgeLook} />
  }

  return (
    <View style={badgeLook}>
      <Letters look={looks.badgeMark}>{children}</Letters>
    </View>
  )
}

export function AvatarGroup({ children, style }: AvatarGroupProps) {
  const groupLook = joinViewLook(looks.group, style)
  const groupedChildren = Children.map(children, shiftLaterAvatar)

  return <View style={groupLook}>{groupedChildren}</View>
}

export function AvatarGroupCount({ children, style }: AvatarGroupCountProps) {
  const countLook = joinViewLook([looks.count, looks.sizeDefault], style)

  return (
    <View style={countLook}>
      <Letters look={looks.letters}>{children}</Letters>
    </View>
  )
}
