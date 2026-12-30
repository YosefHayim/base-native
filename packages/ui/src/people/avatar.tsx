import {
  Children,
  createContext,
  type ReactNode,
  useContext,
  useState,
} from 'react'
import {
  Image,
  type ImageStyle,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { AvatarDrawing, type AvatarDrawingFamily } from './avatar-drawing'
import type { DrawnPerson } from './people-description'
import type { PeopleLook } from './people-look'
import { type Presence, PresenceMark, usePresenceWords } from './presence-mark'

export type { AvatarDrawingFamily } from './avatar-drawing'
export type { DrawnPerson } from './people-description'
export type { PeopleLook } from './people-look'
export type { Presence } from './presence-mark'

type AvatarSize = 'md' | 'sm' | 'lg' | 'xl'

interface AvatarProps {
  name?: string
  drawing?: AvatarDrawingFamily
  // How they look, such as the hair they chose. A name only gives a neutral face.
  person?: Partial<DrawnPerson> | undefined
  // Another look for drawn people than createDesign({ people }).
  people?: PeopleLook
  blinks?: boolean
  children?: ReactNode
  style?: StyleProp<ViewStyle>
  size?: AvatarSize
  presence?: Presence
  // Said after the name, in place of the English word.
  presenceLabel?: string
  // Left out, it enters as the design says. Without that it is there in the
  // first frame, like the name beside it.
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

const SharedAvatarSize = createContext<AvatarSize>('md')

function Letters({ children, look }: LettersProps) {
  if (typeof children == 'string') {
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
  name,
  drawing = 'people',
  person,
  people,
  blinks = true,
  children,
  style,
  size = 'md',
  presence,
  presenceLabel,
  entrance,
}: AvatarProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const presenceWords = usePresenceWords()
  const chosenSize = pickAvatarPlate(size, styles)
  const avatarLook = joinViewLook([styles.avatar, chosenSize], style)

  const chosenEntrance = entrance ?? design.motion.entrance

  // Nobody sees a blink on 24 pixels, so a long list saves the work.
  const isLargeEnoughToBlink = size != 'sm'
  let avatarRole: 'img' | undefined

  if (name != null) {
    avatarRole = 'img'
  }

  let spokenName = name
  let spokenPresence: string | undefined

  if (presence != null) {
    spokenPresence = presenceLabel ?? presenceWords[presence]
  }

  if (name != null && spokenPresence != null) {
    spokenName = `${name}, ${spokenPresence}`
    spokenPresence = undefined
  }

  // The drawing lies at the bottom, so a photo or letters cover it.
  return (
    <SharedAvatarSize value={size}>
      <Entrance
        preset={chosenEntrance ?? 'none'}
        style={[styles.avatar, chosenSize]}
      >
        <View aria-label={spokenName} role={avatarRole} style={avatarLook}>
          {name != null && (
            <View style={styles.drawing}>
              <AvatarDrawing
                blinks={blinks && isLargeEnoughToBlink}
                family={drawing}
                people={people}
                person={person}
                personName={name}
                size={pickAvatarSize(size, design)}
              />
            </View>
          )}
          {children}
          <View style={styles.ring} />
          {presence != null && (
            <PresenceMark
              label={spokenPresence}
              presence={presence}
              ringWidth={design.switchInset}
              side={readPresenceSide(size)}
              style={[styles.presence, readPresencePlace(size, design)]}
            />
          )}
        </View>
      </Entrance>
    </SharedAvatarSize>
  )
}

export function AvatarImage(props: AvatarImageProps) {
  // Each new address starts over, also after one that failed.
  return <AvatarPhoto key={props.src} {...props} />
}

function AvatarPhoto({ src, alt, style }: AvatarImageProps) {
  const styles = useStyles(createStyles)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasLoaded, setHasLoaded] = useState(false)

  function handleImageError() {
    setHasFailed(true)
  }

  function handleImageLoad() {
    setHasLoaded(true)
  }

  if (hasFailed) {
    return null
  }

  const isStillLoading = hasLoaded == false
  const pictureStyle = readPictureStyle(isStillLoading, style, styles)

  if (alt == null) {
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
  const styles = useStyles(createStyles)
  const size = useContext(SharedAvatarSize)
  const fallbackLook = joinViewLook(styles.fallback, style)
  const lettersLook = pickLettersLook(size, styles)

  return (
    <View style={fallbackLook}>
      <Letters look={lettersLook}>{children}</Letters>
    </View>
  )
}

function pickLettersLook(
  size: AvatarSize,
  styles: Styles,
): StyleProp<TextStyle> {
  if (size == 'sm') {
    return [styles.letters, styles.smallLetters]
  }

  if (size == 'xl') {
    return [styles.letters, styles.extraLargeLetters]
  }

  return styles.letters
}

export function AvatarBadge({ children, style }: AvatarBadgeProps) {
  const styles = useStyles(createStyles)
  const isExtraLarge = useContext(SharedAvatarSize) == 'xl'
  const badgePlace = [styles.badge, isExtraLarge && styles.extraLargeBadge]
  const badgeLook = joinViewLook(badgePlace, style)

  if (children == null) {
    const dotLook = joinViewLook([badgePlace, styles.emptyBadge], style)

    return <View style={dotLook} />
  }

  return (
    <View style={badgeLook}>
      <Letters look={styles.badgeMark}>{children}</Letters>
    </View>
  )
}

export function AvatarGroup({ children, style }: AvatarGroupProps) {
  const styles = useStyles(createStyles)
  const groupLook = joinViewLook(styles.group, style)
  const groupedChildren = Children.map(
    children,
    function shiftLaterAvatar(child, index) {
      if (index == 0) {
        return child
      }

      return <View style={styles.overlap}>{child}</View>
    },
  )

  return <View style={groupLook}>{groupedChildren}</View>
}

export function AvatarGroupCount({ children, style }: AvatarGroupCountProps) {
  const styles = useStyles(createStyles)
  const countLook = joinViewLook([styles.count, styles.sizeDefault], style)

  return (
    <View style={countLook}>
      <Letters look={styles.letters}>{children}</Letters>
    </View>
  )
}

const CIRCLE_DIVISOR = 2

const imageLayer = 1
const ringLayer = 2
const badgeLayer = 3

function createStyles(design: Design) {
  const defaultAvatarPixels = pickAvatarSize('md', design)
  const smallAvatarPixels = pickAvatarSize('sm', design)
  const largeAvatarPixels = pickAvatarSize('lg', design)
  const extraLargeAvatarPixels = pickAvatarSize('xl', design)
  const avatarRadius = extraLargeAvatarPixels / CIRCLE_DIVISOR

  const styles = StyleSheet.create({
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
    sizeExtraLarge: {
      width: extraLargeAvatarPixels,
      height: extraLargeAvatarPixels,
    },
    // Ends under the middle of the ring, so no color shows outside it.
    drawing: {
      position: 'absolute',
      inset: design.switchInset / 2,
      overflow: 'hidden',
      borderRadius: avatarRadius,
    },
    image: {
      ...StyleSheet.absoluteFill,
      zIndex: imageLayer,
      overflow: 'hidden',
      borderRadius: avatarRadius,
    },
    imageHidden: {
      opacity: 0,
    },
    fallback: {
      ...StyleSheet.absoluteFill,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: avatarRadius,
      backgroundColor: design.secondary,
    },
    ring: {
      ...StyleSheet.absoluteFill,
      zIndex: ringLayer,
      pointerEvents: 'none',
      borderRadius: avatarRadius,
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
      borderRadius: design.switchThumbSmall / CIRCLE_DIVISOR,
    },
    badge: {
      position: 'absolute',
      bottom: 0,
      end: 0,
      zIndex: badgeLayer,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      width: design.switchThumb,
      height: design.switchThumb,
      borderRadius: design.switchThumb / CIRCLE_DIVISOR,
      backgroundColor: design.primary,
      borderColor: design.background,
      borderWidth: design.switchInset,
    },
    presence: {
      position: 'absolute',
      zIndex: badgeLayer,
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
      borderRadius: avatarRadius,
      backgroundColor: design.secondary,
      borderColor: design.background,
      borderWidth: design.switchInset,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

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
  const avatarRadius = pickAvatarSize(size, design) / CIRCLE_DIVISOR
  const edgeFromCorner = avatarRadius * (1 - Math.SQRT1_2)
  const markRadius = readPresenceSide(size) / 2 + design.switchInset
  const place = edgeFromCorner - markRadius

  return { bottom: place, end: place }
}

function joinViewLook(
  look: StyleProp<ViewStyle>,
  extra: StyleProp<ViewStyle> | undefined,
): StyleProp<ViewStyle> {
  if (extra == null) {
    return look
  }

  return [look, extra]
}

function joinImageLook(
  look: StyleProp<ImageStyle>,
  extra: StyleProp<ImageStyle> | undefined,
): StyleProp<ImageStyle> {
  if (extra == null) {
    return look
  }

  return [look, extra]
}

function pickAvatarPlate(size: AvatarSize, styles: Styles): ViewStyle {
  switch (size) {
    case 'md':
      return styles.sizeDefault

    case 'sm':
      return styles.sizeSmall

    case 'lg':
      return styles.sizeLarge

    case 'xl':
      return styles.sizeExtraLarge
  }
}

function readPictureStyle(
  isStillLoading: boolean,
  extra: StyleProp<ImageStyle> | undefined,
  styles: Styles,
) {
  const shown = joinImageLook(styles.image, extra)

  if (isStillLoading) {
    return joinImageLook(shown, styles.imageHidden)
  }

  return shown
}

prepareStyles(createStyles)
