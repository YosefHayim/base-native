import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import {
  AvatarCircle,
  type AvatarImageProps,
  AvatarLetters,
  AvatarOverlapped,
  AvatarPerson,
  AvatarPhoto,
  AvatarPlan,
  AvatarPresence,
  type AvatarProps,
  useAvatarSize,
} from './parts'
import type { PlanSizes } from './plan-layer'
import type { AvatarSize } from './size'

export type { DrawnPerson } from '../people-description'
export type { PeopleLook } from '../people-look'
export type { Presence } from '../presence-mark'
export type { AvatarDrawingFamily } from './drawing'
export type { PlanForm, PlanState } from './plan'
export type { PlanShape } from './plan-shapes'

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

export function Avatar({ children, size = 'md', ...settings }: AvatarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const sizeStyles = {
    sm: styles.sizeSmall,
    md: styles.sizeDefault,
    lg: styles.sizeLarge,
    xl: styles.sizeExtraLarge,
  }

  return (
    <AvatarCircle
      {...settings}
      size={size}
      sizeStyle={[styles.avatar, sizeStyles[size]]}
    >
      {/* At the bottom, so a photo or letters cover the drawing. */}
      <AvatarPerson
        style={styles.drawing}
        pixels={pickAvatarSize(size, design)}
      />
      {children}
      <View style={styles.ring} />
      <AvatarPlan
        {...pickPlanSizes(size)}
        avatarSide={pickAvatarSize(size, design)}
        haloWidth={design.switchInset}
        style={styles.plan}
      />
      <AvatarPresence
        ringWidth={design.switchInset}
        side={readPresenceSide(size)}
        style={[styles.presence, readPresencePlace(size, design)]}
      />
    </AvatarCircle>
  )
}

export function AvatarImage(props: AvatarImageProps) {
  const styles = useStyles(createStyles)

  // Each new address starts over, also after one that failed.
  return (
    <AvatarPhoto
      key={JSON.stringify(props.src)}
      {...props}
      style={[styles.image, props.style]}
      loadingStyle={styles.imageHidden}
    />
  )
}

export function AvatarFallback({ children, style }: AvatarFallbackProps) {
  const styles = useStyles(createStyles)
  const size = useAvatarSize()

  return (
    <View style={[styles.fallback, style]}>
      <AvatarLetters
        style={[
          styles.letters,
          size == 'sm' && styles.smallLetters,
          size == 'xl' && styles.extraLargeLetters,
        ]}
      >
        {children}
      </AvatarLetters>
    </View>
  )
}

// With nothing in it, a small dot.
export function AvatarBadge({ children, style }: AvatarBadgeProps) {
  const styles = useStyles(createStyles)
  const isExtraLarge = useAvatarSize() == 'xl'
  const place = [styles.badge, isExtraLarge && styles.extraLargeBadge]

  if (children == null) {
    return <View style={[place, styles.emptyBadge, style]} />
  }

  return (
    <View style={[place, style]}>
      <AvatarLetters style={styles.badgeMark}>{children}</AvatarLetters>
    </View>
  )
}

export function AvatarGroup({ children, style }: AvatarGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.group, style]}>
      <AvatarOverlapped overlapStyle={styles.overlap}>
        {children}
      </AvatarOverlapped>
    </View>
  )
}

export function AvatarGroupCount({ children, style }: AvatarGroupCountProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.count, styles.sizeDefault, style]}>
      <AvatarLetters style={styles.letters}>{children}</AvatarLetters>
    </View>
  )
}

export function pickAvatarSize(size: AvatarSize, design: Design): number {
  switch (size) {
    case 'md':
      return design.controlHeightSmall

    case 'sm':
      return design.controlHeightExtraSmall

    case 'lg':
      return design.controlHeightLarge

    case 'xl':
      return design.controlHeightLarge * 2
  }
}

// The smallest picture shows the mark in place of a label.
function pickPlanSizes(size: AvatarSize): PlanSizes {
  switch (size) {
    case 'sm':
      return { markSide: 10, labelHeight: 0, labelFontSize: 0 }

    case 'md':
      return { markSide: 12, labelHeight: 12, labelFontSize: 8 }

    case 'lg':
      return { markSide: 15, labelHeight: 14, labelFontSize: 9 }

    case 'xl':
      return { markSide: 24, labelHeight: 21, labelFontSize: 13 }
  }
}

// How large the mark of the presence is.
function readPresenceSide(size: AvatarSize): number {
  switch (size) {
    case 'sm':
      return 8

    case 'md':
      return 9

    case 'lg':
      return 11

    case 'xl':
      return 16
  }
}

// The middle of the mark lies on the edge of the circle, halfway between its
// lowest point and its side.
function readPresencePlace(size: AvatarSize, design: Design): ViewStyle {
  const avatarRadius = pickAvatarSize(size, design) / 2
  const edgeFromCorner = avatarRadius * (1 - Math.SQRT1_2)
  const markRadius = readPresenceSide(size) / 2 + design.switchInset
  const place = edgeFromCorner - markRadius

  return { bottom: place, end: place }
}

const IMAGE_LAYER = 1
const RING_LAYER = 2
const BADGE_LAYER = 3

function createStyles(design: Design) {
  const defaultPixels = pickAvatarSize('md', design)
  const smallPixels = pickAvatarSize('sm', design)
  const largePixels = pickAvatarSize('lg', design)
  const extraLargePixels = pickAvatarSize('xl', design)
  // Enough to make every size a circle.
  const roundCorner = extraLargePixels / 2

  const styles = StyleSheet.create({
    avatar: {
      flexShrink: 0,
      position: 'relative',
    },
    sizeDefault: {
      width: defaultPixels,
      height: defaultPixels,
    },
    sizeSmall: {
      width: smallPixels,
      height: smallPixels,
    },
    sizeLarge: {
      width: largePixels,
      height: largePixels,
    },
    sizeExtraLarge: {
      width: extraLargePixels,
      height: extraLargePixels,
    },
    // Ends under the middle of the ring, so no color shows outside it.
    drawing: {
      position: 'absolute',
      inset: design.switchInset / 2,
      overflow: 'hidden',
      borderRadius: roundCorner,
    },
    image: {
      ...StyleSheet.absoluteFill,
      zIndex: IMAGE_LAYER,
      overflow: 'hidden',
      borderRadius: roundCorner,
    },
    imageHidden: {
      opacity: 0,
    },
    fallback: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: roundCorner,
      backgroundColor: design.secondary,
    },
    ring: {
      ...StyleSheet.absoluteFill,
      zIndex: RING_LAYER,
      pointerEvents: 'none',
      borderRadius: roundCorner,
      borderColor: design.background,
      // switchInset is the only 2px token. It is the ring between overlapping avatars.
      borderWidth: design.switchInset,
    },
    letters: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
      textAlign: 'center',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    smallLetters: {
      fontSize: 10,
    },
    extraLargeLetters: {
      fontSize: 26,
    },
    emptyBadge: {
      width: design.switchThumbSmall,
      height: design.switchThumbSmall,
      borderRadius: design.switchThumbSmall / 2,
    },
    badge: {
      position: 'absolute',
      bottom: 0,
      end: 0,
      zIndex: BADGE_LAYER,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      width: design.switchThumb,
      height: design.switchThumb,
      borderRadius: design.switchThumb / 2,
      backgroundColor: design.primary,
      borderColor: design.background,
      borderWidth: design.switchInset,
    },
    // Below a badge and the presence, so they lie on top of its ring.
    plan: {
      ...StyleSheet.absoluteFill,
      zIndex: RING_LAYER,
    },
    presence: {
      position: 'absolute',
      zIndex: BADGE_LAYER,
    },
    // A larger circle curves further away from its corner.
    extraLargeBadge: {
      bottom: 5,
      end: 5,
    },
    badgeMark: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
      textAlignVertical: 'center',
      includeFontPadding: false,
    },
    group: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    overlap: {
      marginStart: -design.captionGap,
      flexShrink: 0,
    },
    count: {
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: roundCorner,
      backgroundColor: design.secondary,
      borderColor: design.background,
      borderWidth: design.switchInset,
    },
  })

  return styles
}

prepareStyles(createStyles)
