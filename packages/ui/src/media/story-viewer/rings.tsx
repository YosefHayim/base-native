import {
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle } from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { StoryAvatar } from './story-viewer-face'
import {
  isStorySeen,
  listStoriesWithSlides,
  type Story,
} from './story-viewer-rules'
import {
  englishStoryViewerWords,
  type StoryViewerWords,
} from './story-viewer-words'

export type StoryRingsSize = 'sm' | 'md' | 'lg'

interface StoryRingsProps {
  stories: readonly Story[]
  seen?: readonly string[]
  onPress: (storyId: string) => void
  size?: StoryRingsSize
  words?: SomeWords<StoryViewerWords>
  style?: StyleProp<ViewStyle>
}

interface RingProps {
  story: Story
  seen: readonly string[]
  side: number
}

export function StoryRings({
  stories,
  seen = NOTHING_SEEN,
  onPress,
  size = 'md',
  words: passedWords,
  style,
}: StoryRingsProps) {
  const styles = useStyles(createStyles)
  const words = useWords('storyViewer', englishStoryViewerWords, passedWords)
  const storiesWithSlides = listStoriesWithSlides(stories)
  const side = RING_SIDES[size]

  return (
    <ScrollView
      contentContainerStyle={styles.rings}
      horizontal
      showsHorizontalScrollIndicator={false}
      style={[styles.ringRow, style]}
    >
      {storiesWithSlides.map(function showRing(story) {
        const isSeen = isStorySeen(story, seen)

        function openStory() {
          onPress(story.id)
        }

        function pickStateLabel() {
          if (isSeen) {
            return words.seenStory
          }

          return words.newStory
        }

        return (
          <Pressable
            accessibilityLabel={`${story.name}, ${pickStateLabel()}`}
            accessibilityRole="button"
            key={story.id}
            onPress={openStory}
            style={pickRingLook}
          >
            <Ring seen={seen} side={side} story={story} />
            <Text
              numberOfLines={1}
              style={[
                styles.name,
                { maxWidth: side + 12 },
                isSeen && styles.seenName,
              ]}
            >
              {story.name}
            </Text>
          </Pressable>
        )
      })}
    </ScrollView>
  )
}

// One part for each slide. A new one is thick and in the brand color, a seen
// one is only a thin line, so it can be told apart without color.
function Ring({ story, seen, side }: RingProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const middle = side / 2
  const radius = middle - NEW_LINE / 2
  const wholeLength = Math.PI * radius * 2
  const partLength = wholeLength / story.slides.length
  const gap = pickGap(story.slides.length)
  const pictureSide = side - RING_DISTANCE * 2

  return (
    <View style={{ width: side, height: side }}>
      <Svg fill="none" height={side} width={side}>
        {story.slides.map(function drawPart(slide, slidePlace) {
          const isSeen = seen.includes(slide.id)

          return (
            <Circle
              cx={middle}
              cy={middle}
              key={slide.id}
              r={radius}
              stroke={pickInk(isSeen, design)}
              strokeDasharray={[
                partLength - gap,
                wholeLength - partLength + gap,
              ]}
              strokeDashoffset={-(slidePlace * partLength + gap / 2)}
              strokeLinecap="round"
              strokeWidth={pickLine(isSeen)}
              transform={`rotate(-90 ${middle} ${middle})`}
            />
          )
        })}
      </Svg>

      <View
        style={[
          styles.picture,
          {
            width: pictureSide,
            height: pictureSide,
            borderRadius: pictureSide / 2,
          },
          isStorySeen(story, seen) && styles.seenPicture,
        ]}
      >
        <StoryAvatar story={story} />
      </View>
    </View>
  )
}

function pickRingLook({ pressed }: PressableStateCallbackType) {
  return [ringPress.ring, pressed && ringPress.pressed]
}

function pickGap(slideCount: number) {
  if (slideCount == 1) {
    return 0
  }

  return NEW_LINE + 4
}

function pickInk(isSeen: boolean, design: Design) {
  if (isSeen) {
    return design.ring
  }

  return design.primary
}

function pickLine(isSeen: boolean) {
  if (isSeen) {
    return 1
  }

  return NEW_LINE
}

const NOTHING_SEEN: readonly string[] = []
const RING_SIDES = { sm: 56, md: 72, lg: 88 }
const RING_DISTANCE = 6
const NEW_LINE = 3

// A row that scrolls cuts off the focus outline of a ring at its edge.
const FOCUS_ROOM = 6

const ringPress = StyleSheet.create({
  ring: {
    alignItems: 'center',
    gap: 8,
  },
  pressed: {
    opacity: 0.7,
  },
})

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    ringRow: {
      flexGrow: 0,
      alignSelf: 'stretch',
      margin: -FOCUS_ROOM,
    },
    rings: {
      gap: 16,
      padding: FOCUS_ROOM,
    },
    picture: {
      position: 'absolute',
      top: RING_DISTANCE,
      start: RING_DISTANCE,
      overflow: 'hidden',
      backgroundColor: design.secondary,
    },
    // The face steps back into the page and keeps its own colors.
    seenPicture: {
      opacity: 0.55,
    },
    name: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      textAlign: 'center',
    },
    seenName: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
  })

  return styles
}

prepareStyles(createStyles)
