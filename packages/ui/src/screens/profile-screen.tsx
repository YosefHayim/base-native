import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { FlyingPicture } from '../media/flying-picture'
import { MovingNumber, type NumberEffect } from '../motion/moving-number'
import type { AvatarDrawingFamily } from '../people/avatar'
import type { DrawnPerson } from '../people/people-description'
import { AnimatedText, Text } from '../words-and-labels/text'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenPicture } from './screen-picture'

export interface ProfileWords extends Pick<SharedWords, 'back'> {
  edit: string
  share: string
  openPicture: string
  // Stands where the line about the person will be, until there is one.
  addLine: string
}

const englishWords = {
  edit: 'Edit',
  addLine: 'Add a few words about you',
  // Only heard, with a screen reader.
  share: 'Share profile',
  openPicture: 'Open the photo',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    profileScreen: ProfileWords
  }
}

export interface ProfilePerson {
  name: string
  userName?: string
  // A few words about the person.
  line?: string
  // How their drawn face looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

export interface ProfileNumber {
  id: string
  // Already written for the reader, such as 1,204.
  amount: string
  label: string
  onPress?: () => void
}

export interface ProfileSection {
  id: string
  title: string
  children: ReactNode
}

interface ProfileScreenProps {
  person: ProfilePerson
  // A photo of any size, cut round. Without it, the name gets its own drawing.
  picture?: ReactNode
  // What is drawn without a photo, such as forms for a group.
  drawing?: AvatarDrawingFamily | undefined
  // Makes the picture a button that shows it large.
  onOpenPicture?: (() => void) | undefined
  // Inside of a FlyingPictureRoom, the picture flies from and to other screens
  // that show one with this id.
  flyingPictureId?: string | undefined
  numbers?: readonly ProfileNumber[]
  numberEffect?: NumberEffect
  sections?: readonly ProfileSection[]
  words?: Partial<ProfileWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
  onEdit?: (() => void) | undefined
  onShare?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

export function ProfileScreen({
  person,
  picture,
  drawing,
  onOpenPicture,
  flyingPictureId,
  numbers = [],
  numberEffect,
  sections = [],
  words: passedWords,
  insets = NO_INSETS,
  style,
  onEdit,
  onShare,
  onBack,
}: ProfileScreenProps) {
  const words = useWords('profileScreen', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [screenWidth, setScreenWidth] = useState(0)
  const scrolled = useAnimatedValue(0)
  const [handleScroll] = useState(function createScrollHandler() {
    return Animated.event(
      [{ nativeEvent: { contentOffset: { y: scrolled } } }],
      {
        useNativeDriver: canUseNativeDriver(),
      },
    )
  })

  // The name under the picture has left the screen here.
  const smallNameShare = scrolled.interpolate({
    inputRange: [PICTURE_TRAVEL, PICTURE_TRAVEL + 28],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  const smallNameRise = smallNameShare.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  })

  let backIcon: IconName = 'chevron-left'

  if (isRightToLeft) {
    backIcon = 'chevron-right'
  }

  // On a tablet the page stands in the middle, and the picture starts there too.
  const roomBesidePage = Math.max(0, (screenWidth - WIDEST_PAGE) / 2)

  function measureScreen(event: LayoutChangeEvent) {
    setScreenWidth(event.nativeEvent.layout.width)
  }

  const roundPicture = (
    <FlyingPicture id={flyingPictureId} side={PICTURE_SIDE}>
      <ScreenPicture
        drawing={drawing}
        name={person.name}
        person={person.person}
        picture={picture}
        side={PICTURE_SIDE}
      />
    </FlyingPicture>
  )

  return (
    <View style={[styles.screen, style]} onLayout={measureScreen}>
      <Animated.ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + BAR_HEIGHT + PICTURE_DROP,
            paddingBottom: insets.bottom + 32,
          },
        ]}
        scrollEventThrottle={16}
        style={styles.scroll}
        onScroll={handleScroll}
      >
        <View style={styles.picturePlace} />

        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.name}>
            {person.name}
          </Text>
          {person.userName != null && (
            <Text style={styles.userName}>{person.userName}</Text>
          )}
          <PersonLine line={person.line} words={words} onEdit={onEdit} />
        </View>

        {numbers.length > 0 && (
          <View style={styles.numbers}>
            {numbers.map(function drawNumber(number) {
              return (
                <NumberPlace
                  effect={numberEffect}
                  key={number.id}
                  number={number}
                />
              )
            })}
          </View>
        )}

        {sections.map(function drawSection(section) {
          return (
            <View key={section.id} style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                {section.title}
              </Text>
              {section.children}
            </View>
          )
        })}
      </Animated.ScrollView>

      <View style={[styles.bar, { height: insets.top + BAR_HEIGHT }]}>
        <Animated.View style={[styles.barLine, { opacity: smallNameShare }]} />

        {onBack != null && (
          <BarButton icon={backIcon} label={words.back} onPress={onBack} />
        )}

        <View aria-hidden style={styles.barMiddle}>
          <AnimatedText
            numberOfLines={1}
            style={[
              styles.smallName,
              onBack == null && styles.smallNameWithoutBack,
              {
                opacity: smallNameShare,
                transform: [{ translateY: smallNameRise }],
              },
            ]}
          >
            {person.name}
          </AnimatedText>
        </View>

        {onShare != null && (
          <BarButton icon="share" label={words.share} onPress={onShare} />
        )}
        {onEdit != null && <EditButton label={words.edit} onPress={onEdit} />}
      </View>

      <TravellingPicture
        hasBack={onBack != null}
        roomBesidePage={roomBesidePage}
        scrolled={scrolled}
        top={insets.top}
      >
        {onOpenPicture == null && roundPicture}
        {onOpenPicture != null && (
          <Pressable
            accessibilityLabel={words.openPicture}
            accessibilityRole="button"
            onPress={onOpenPicture}
          >
            {roundPicture}
          </Pressable>
        )}
      </TravellingPicture>
    </View>
  )
}

interface TravellingPictureProps {
  hasBack: boolean
  roomBesidePage: number
  scrolled: Animated.Value
  top: number
  children: ReactNode
}

// One picture for both places. It scrolls up with the page, gets smaller on the
// way and stays in the bar, so nobody loses sight of whose page this is.
function TravellingPicture({
  hasBack,
  roomBesidePage,
  scrolled,
  top,
  children,
}: TravellingPictureProps) {
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()

  let sideways = -roomBesidePage
  let origin = 'top left'

  if (hasBack) {
    sideways += SMALL_PICTURE_START_AFTER_BACK - SIDE_GAP
  }

  if (isRightToLeft) {
    sideways = -sideways
    origin = 'top right'
  }

  const translateY = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [0, -PICTURE_TRAVEL],
    extrapolateRight: 'clamp',
  })

  const translateX = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [0, sideways],
    extrapolate: 'clamp',
  })

  const scale = scrolled.interpolate({
    inputRange: [0, PICTURE_TRAVEL],
    outputRange: [1, SMALL_PICTURE_SIDE / PICTURE_SIDE],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.picture,
        {
          top: top + BAR_HEIGHT + PICTURE_DROP,
          start: roomBesidePage + SIDE_GAP,
          transform: [{ translateX }, { translateY }, { scale }],
          transformOrigin: origin,
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}

interface PersonLineProps {
  line: string | undefined
  words: ProfileWords
  onEdit: (() => void) | undefined
}

function PersonLine({ line, words, onEdit }: PersonLineProps) {
  const styles = useStyles(createStyles)

  if (line != null && line != '') {
    return <Text style={styles.line}>{line}</Text>
  }

  if (onEdit == null) {
    return null
  }

  return (
    <Pressable
      accessibilityLabel={words.addLine}
      accessibilityRole="button"
      style={styles.addLine}
      onPress={onEdit}
    >
      <Text style={styles.addLineWords}>{words.addLine}</Text>
    </Pressable>
  )
}

interface NumberPlaceProps {
  number: ProfileNumber
  effect: NumberEffect | undefined
}

function NumberPlace({ number, effect }: NumberPlaceProps) {
  const styles = useStyles(createStyles)

  const inside = (
    <>
      <MovingNumber effect={effect} style={styles.amount}>
        {number.amount}
      </MovingNumber>
      <Text style={styles.numberLabel}>{number.label}</Text>
    </>
  )

  if (number.onPress == null) {
    return (
      <View
        accessibilityLabel={`${number.amount} ${number.label}`}
        accessible={true}
        style={styles.number}
      >
        {inside}
      </View>
    )
  }

  function pickNumberLook({ pressed }: PressableStateCallbackType) {
    return [styles.number, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={`${number.amount} ${number.label}`}
      accessibilityRole="button"
      style={pickNumberLook}
      onPress={number.onPress}
    >
      {inside}
    </Pressable>
  )
}

interface BarButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function BarButton({ icon, label, onPress }: BarButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.barButton, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickButtonLook}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name={icon} width={24} />
    </Pressable>
  )
}

interface EditButtonProps {
  label: string
  onPress: () => void
}

function EditButton({ label, onPress }: EditButtonProps) {
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.edit, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickButtonLook}
      onPress={onPress}
    >
      <Text style={styles.editWords}>{label}</Text>
    </Pressable>
  )
}

const SIDE_GAP = 24
const WIDEST_PAGE = 440
const BAR_HEIGHT = 52
const TOUCH_SIDE = 44
const PICTURE_SIDE = 80
const SMALL_PICTURE_SIDE = 32
const SMALL_PICTURE_START_AFTER_BACK = 58

// From the bar down to the large picture, and from there up into the bar.
const PICTURE_DROP = 12
const PICTURE_TRAVEL =
  PICTURE_DROP + BAR_HEIGHT - (BAR_HEIGHT - SMALL_PICTURE_SIDE) / 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: design.background,
    },
    scroll: {
      flex: 1,
    },
    content: {
      width: '100%',
      maxWidth: WIDEST_PAGE,
      alignSelf: 'center',
      gap: 32,
      paddingHorizontal: SIDE_GAP,
    },
    picturePlace: {
      height: PICTURE_SIDE,
      marginBottom: -16,
    },
    picture: {
      position: 'absolute',
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
    },
    heading: {
      gap: 4,
    },
    name: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    userName: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    line: {
      maxWidth: 520,
      marginTop: 8,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 24,
    },
    addLine: {
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
    },
    addLineWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    numbers: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 32,
      rowGap: 12,
    },
    number: {
      minHeight: TOUCH_SIDE,
    },
    amount: {
      color: design.foreground,
      fontSize: 22,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      letterSpacing: -0.4,
      lineHeight: 28,
    },
    numberLabel: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    section: {
      gap: 12,
    },
    sectionTitle: {
      color: design.foreground,
      fontSize: 18,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 24,
    },
    bar: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingBottom: (BAR_HEIGHT - TOUCH_SIDE) / 2,
      paddingHorizontal: 12,
      backgroundColor: design.background,
    },
    barLine: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    barMiddle: {
      flex: 1,
      height: TOUCH_SIDE,
      justifyContent: 'center',
    },
    // Leaves room for the small picture.
    smallNameWithoutBack: {
      marginStart: 54,
    },
    smallName: {
      marginStart: 44,
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    barButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    edit: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 12,
    },
    editWords: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.55,
    },
  })

  return styles
}

prepareStyles(createStyles)
