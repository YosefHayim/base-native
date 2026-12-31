import { type ReactNode, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import type { NumberEffect } from '../../motion/moving-number/moving-number'
import type { AvatarDrawingFamily } from '../../people/avatar/avatar'
import { Text } from '../../words-and-labels/text/text'
import { type ProfileNumber, ProfileNumbers } from '../profile-numbers'
import { type ProfilePerson, ProfilePicture, ProfileTop } from '../profile-top'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import {
  BAR_HEIGHT,
  PICTURE_DROP,
  ProfileBar,
  SIDE_GAP,
  TravellingPicture,
} from './bar'
import { type ProfileWords, useProfileWords } from './words'

export type { ProfileNumber } from '../profile-numbers'
export type { ProfilePerson } from '../profile-top'
export type { ProfileWords } from './words'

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

const WIDEST_PAGE = 440

export function ProfileScreen({
  person,
  picture,
  drawing,
  onOpenPicture,
  flyingPictureId,
  numbers,
  numberEffect,
  sections = [],
  words: passedWords,
  insets = NO_INSETS,
  style,
  onEdit,
  onShare,
  onBack,
}: ProfileScreenProps) {
  const words = useProfileWords(passedWords)
  const styles = useStyles(createStyles)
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

  // On a tablet the page stands in the middle, and the picture starts there too.
  const roomBesidePage = Math.max(0, (screenWidth - WIDEST_PAGE) / 2)

  function measureScreen(event: LayoutChangeEvent) {
    setScreenWidth(event.nativeEvent.layout.width)
  }

  // Each area below can be taken out: delete its lines.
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
        <ProfileTop
          keepsPictureRoom
          person={person}
          words={passedWords}
          onEdit={onEdit}
        />

        <ProfileNumbers numberEffect={numberEffect} numbers={numbers} />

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

      <ProfileBar
        name={person.name}
        scrolled={scrolled}
        top={insets.top}
        words={words}
        onBack={onBack}
        onEdit={onEdit}
        onShare={onShare}
      />

      <TravellingPicture
        hasBack={onBack != null}
        roomBesidePage={roomBesidePage}
        scrolled={scrolled}
        top={insets.top}
      >
        <ProfilePicture
          drawing={drawing}
          flyingPictureId={flyingPictureId}
          person={person}
          picture={picture}
          words={passedWords}
          onOpenPicture={onOpenPicture}
        />
      </TravellingPicture>
    </View>
  )
}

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
  })

  return styles
}

prepareStyles(createStyles)
