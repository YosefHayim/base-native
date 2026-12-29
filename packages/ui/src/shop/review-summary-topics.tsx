import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { type ReviewTopic, readHappyPercent } from './review-summary-rules'

interface TopicChipsProps {
  topics: readonly ReviewTopic[]
  chosenId: string | null
  writeCount: (count: number) => string
  describeTopic: (topic: ReviewTopic) => string
  onPress: (topicId: string) => void
}

// Words that people use often. The line under each shows how many who wrote the
// word are happy, so a common complaint doesn't look like praise.
export function TopicChips({
  topics,
  chosenId,
  writeCount,
  describeTopic,
  onPress,
}: TopicChipsProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.chips}>
      {topics.map(function drawChip(topic) {
        const isChosen = topic.id == chosenId
        const happyPercent = readHappyPercent(topic)

        return (
          <Pressable
            accessibilityLabel={describeTopic(topic)}
            accessibilityRole="button"
            accessibilityState={{ selected: isChosen }}
            aria-pressed={isChosen}
            key={topic.id}
            style={[looks.chip, isChosen && looks.chosenChip]}
            onPress={function filterByTopic() {
              onPress(topic.id)
            }}
          >
            <View style={looks.words}>
              <Text style={[looks.label, isChosen && looks.chosenLabel]}>
                {topic.label}
              </Text>
              <Text style={[looks.count, isChosen && looks.chosenCount]}>
                {writeCount(topic.count)}
              </Text>
            </View>

            <View style={[looks.track, isChosen && looks.chosenTrack]}>
              <View
                style={[
                  looks.happy,
                  isChosen && looks.chosenHappy,
                  { width: `${happyPercent}%` },
                ]}
              />
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

// The chosen chip is black in light and white in dark. Grey shows on both.
const TRACK_ON_THE_CHOICE = 'rgba(128, 128, 128, 0.7)'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    chip: {
      minHeight: 44,
      justifyContent: 'center',
      gap: 5,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    chosenChip: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    words: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 6,
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: 18,
    },
    chosenLabel: {
      color: design.primaryForeground,
    },
    count: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: 18,
    },
    chosenCount: {
      color: design.primaryForeground,
      opacity: 0.75,
    },
    track: {
      height: 3,
      overflow: 'hidden',
      borderRadius: 2,
      backgroundColor: design.switchTrack,
    },
    chosenTrack: {
      backgroundColor: TRACK_ON_THE_CHOICE,
    },
    happy: {
      height: '100%',
      borderRadius: 2,
      backgroundColor: design.primaryInk,
    },
    chosenHappy: {
      backgroundColor: design.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
