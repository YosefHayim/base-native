import { lazy, Suspense } from 'react'
import { Animated, StyleSheet } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'

import { chosenPeople } from '@/docs/example-apps/example-people'

import type { EditorLanguage } from '../languages'
import { type EditorFont, type EditorPeople, peopleLooks } from '../settings'
import type { PictureMoment } from './choice-tile'
import { useReplay } from './use-replay'

// Every flag of the world is one large script, so it comes after the page.
const Flag = lazy(async function loadFlags() {
  const { Flag: LoadedFlag } = await import('touchmade/flag')

  return { default: LoadedFlag }
})

interface FontPictureProps extends PictureMoment {
  font: EditorFont
}

interface PeoplePictureProps extends PictureMoment {
  people: EditorPeople
}

interface LanguagePictureProps extends PictureMoment {
  language: EditorLanguage
}

// Two letters in the font itself.
export function FontPicture({ font, playCount }: FontPictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 450)
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [9, 0],
  })

  return (
    <Animated.Text
      style={[
        styles.letters,
        font != 'phone' && { fontFamily: font },
        { opacity: progress, transform: [{ translateY }] },
      ]}
    >
      Ag
    </Animated.Text>
  )
}

const FACES_IN_TURN = 5

// The same people in every look, one after the other.
export function PeoplePicture({ people, playCount }: PeoplePictureProps) {
  const shownPerson = chosenPeople[playCount % FACES_IN_TURN]

  if (shownPerson == null) {
    return null
  }

  return (
    <Avatar
      entrance="none"
      name={shownPerson.name}
      people={peopleLooks[people]}
      person={shownPerson.person}
      size="sm"
    />
  )
}

const flagCodes: Record<EditorLanguage, string> = {
  english: 'US',
  german: 'DE',
  french: 'FR',
  hebrew: 'IL',
}

const FLAG_WIDTH = 30
const FLAG_HEIGHT = 20

// The flag waves.
export function LanguagePicture({ language, playCount }: LanguagePictureProps) {
  const styles = useStyles(createStyles)
  const progress = useReplay(playCount, 900)
  const skewY = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: ['0deg', '-10deg', '8deg', '-4deg', '0deg'],
  })

  return (
    <Animated.View style={[styles.flag, { transform: [{ skewY }] }]}>
      <Suspense>
        <Flag
          code={flagCodes[language]}
          entrance="none"
          height={FLAG_HEIGHT}
          width={FLAG_WIDTH}
        />
      </Suspense>
    </Animated.View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    letters: {
      color: design.foreground,
      fontSize: 19,
      lineHeight: 24,
    },
    flag: {
      overflow: 'hidden',
      width: FLAG_WIDTH,
      height: FLAG_HEIGHT,
      borderRadius: 4,
    },
  })

  return styles
}

prepareStyles(createStyles)
