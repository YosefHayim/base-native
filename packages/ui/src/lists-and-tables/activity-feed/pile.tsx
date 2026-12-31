import { useEffect, useState } from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { glideEase } from '../../hooks/use-glide'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { Avatar, AvatarImage, pickAvatarSize } from '../../people/avatar/avatar'
import {
  type ActivityChange,
  MOST_PEOPLE_IN_PILE,
  type PilePlace,
  placeInPile,
} from './rules'

interface ActivityPileProps {
  changes: readonly ActivityChange[]
  isOpen: boolean
  // The people behind the pile are only drawn while their lines are there.
  hasHistory: boolean
  // From the top of the entry to the line of a change.
  lineTops: Readonly<Record<string, number>>
}

interface PersonProps {
  place: PilePlace
  // Where the person stands beside its line, or null in the pile.
  lineTop: number | null
  pileTop: number
  isNewcomer: boolean
}

interface Glide {
  start: number
  target: number
}

// The people of one entry. Closed they lie on a pile, open everybody stands
// beside the own line.
export function ActivityPile({
  changes,
  isOpen,
  hasHistory,
  lineTops,
}: ActivityPileProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [firstChangeIds] = useState(function rememberFirstChanges() {
    return changes.map(function readId({ id }) {
      return id
    })
  })

  const places = placeInPile(changes)
  const seenPlaces = places.filter(function isSeen({ isSeenInPile }) {
    return isSeenInPile
  })
  const pileTop = readPileTop(seenPlaces.length, design)
  let drawnPlaces = seenPlaces

  if (hasHistory) {
    drawnPlaces = places
  }

  function readLineTop(changeId: string): number | null {
    if (isOpen == false) {
      return null
    }

    return lineTops[changeId] ?? null
  }

  return (
    <View aria-hidden={true} style={styles.rail}>
      {drawnPlaces.map(function showPerson(place) {
        return (
          <Person
            isNewcomer={firstChangeIds.includes(place.change.id) == false}
            key={place.change.id}
            lineTop={readLineTop(place.change.id)}
            pileTop={pileTop}
            place={place}
          />
        )
      })}
    </View>
  )
}

function Person({ place, lineTop, pileTop, isNewcomer }: PersonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const { change, depth, isSeenInPile } = place

  // A smaller face shrinks to its middle, so it moves down by what it lost.
  const lostBelow =
    (pickAvatarSize('md', design) * depth * SMALLER_PER_STEP) / 2
  let top = pileTop + depth * PILE_STEP + lostBelow
  let scale = 1 - depth * SMALLER_PER_STEP
  let opacity = Number(isSeenInPile)
  // Only an edge of the lower ones is seen, and half a chin is no face.
  let cover = Number(depth > 0)

  if (lineTop != null) {
    top = lineTop
    scale = 1
    opacity = 1
    cover = 0
  }

  let startTop = top
  let startOpacity = opacity

  // Who just changed something drops on the pile.
  if (isNewcomer && isSeenInPile) {
    startTop = top - NEWCOMER_DROP
    startOpacity = 0
  }

  const movingTop = useGlidingNumber({ start: startTop, target: top })
  const movingScale = useGlidingNumber({ start: scale, target: scale })
  const movingCover = useGlidingNumber({ start: cover, target: cover })
  const movingOpacity = useGlidingNumber({
    start: startOpacity,
    target: opacity,
  })

  return (
    <Animated.View
      style={[
        styles.person,
        { zIndex: MOST_PEOPLE_IN_PILE - depth },
        {
          opacity: movingOpacity,
          transform: [{ translateY: movingTop }, { scale: movingScale }],
        },
      ]}
    >
      <Avatar entrance="none" name={change.personName} person={change.person}>
        {change.photo != null && <AvatarImage src={change.photo} />}
      </Avatar>

      <Animated.View style={[styles.cover, { opacity: movingCover }]} />
    </Animated.View>
  )
}

// Starts at rest and moves whenever its target is another one.
function useGlidingNumber({ start, target }: Glide): Animated.Value {
  const timeScale = useTimeScale()
  const amount = useAnimatedValue(start)

  useEffect(
    function glideToTarget() {
      const gliding = Animated.timing(amount, {
        toValue: target,
        duration: PILE_MILLISECONDS * timeScale,
        easing: glideEase,
        useNativeDriver: canUseNativeDriver(),
      })

      gliding.start()

      return function stopGliding() {
        gliding.stop()
      }
    },
    [amount, target, timeScale],
  )

  return amount
}

// The middle of the pile is the middle of the two lines beside it.
function readPileTop(peopleCount: number, design: Design): number {
  const pileHeight =
    pickAvatarSize('md', design) + (peopleCount - 1) * PILE_STEP

  return (readHeadHeight(design) - pileHeight) / 2
}

// The title and the newest change, one line each.
export function readHeadHeight(design: Design): number {
  return readTitleHeight(design) + readLineHeight(design)
}

export function readTitleHeight(design: Design): number {
  return Math.round(design.bodySize * 1.4)
}

export function readLineHeight(design: Design): number {
  return Math.round(design.labelSize * 1.45)
}

export const PILE_MILLISECONDS = 380

const PILE_STEP = 6
const SMALLER_PER_STEP = 0.14
const NEWCOMER_DROP = 14
// Keeps two faces apart where one covers the other.
const GAP_AROUND_FACE = 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    rail: {
      width: pickAvatarSize('md', design),
    },
    person: {
      position: 'absolute',
      top: -GAP_AROUND_FACE,
      start: -GAP_AROUND_FACE,
      padding: GAP_AROUND_FACE,
      borderRadius: pickAvatarSize('md', design),
      backgroundColor: design.background,
    },
    cover: {
      position: 'absolute',
      top: GAP_AROUND_FACE,
      bottom: GAP_AROUND_FACE,
      start: GAP_AROUND_FACE,
      end: GAP_AROUND_FACE,
      borderRadius: pickAvatarSize('md', design),
      backgroundColor: design.switchTrack,
    },
  })

  return styles
}

prepareStyles(createStyles)
