import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useDesign, useLooks } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/theme/docs-colors'

interface PickChoice {
  name: string
  title: string
}

interface PickChipsProps {
  title: string
  choices: readonly PickChoice[]
  picks: readonly string[]
  // One line that scrolls, for a narrow screen.
  isShort: boolean
  onToggle: (name: string) => void
}

// A chip is as wide when it is picked as when it is not, so nothing moves.
export function PickChips({
  title,
  choices,
  picks,
  isShort,
  onToggle,
}: PickChipsProps) {
  const looks = useLooks(describeLooks)
  const { foreground, mutedForeground } = useDesign()

  const chips = choices.map(function showChip(choice) {
    const isPicked = picks.includes(choice.name)
    let sign = <Icon color={mutedForeground} name="plus" width={14} />

    if (isPicked) {
      sign = <Icon color={foreground} name="check" width={14} />
    }

    function handlePress() {
      onToggle(choice.name)
    }

    return (
      <Pressable
        accessibilityRole="button"
        aria-pressed={isPicked}
        key={choice.name}
        style={[looks.chip, isPicked && looks.pickedChip]}
        onPress={handlePress}
      >
        {sign}
        <Text style={[looks.name, isPicked && looks.pickedName]}>
          {choice.title}
        </Text>
      </Pressable>
    )
  })

  return (
    <View aria-label={title} role="group" style={looks.group}>
      <Text style={looks.title}>{title}</Text>

      {isShort && (
        <ScrollView
          contentContainerStyle={looks.shortLine}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={looks.shortLineRoom}
        >
          {chips}
        </ScrollView>
      )}

      {isShort == false && <View style={looks.chips}>{chips}</View>}
    </View>
  )
}

// The line reaches both edges of a phone, so it looks cut off and not finished.
const PHONE_PAGE_SIDE = 16

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      gap: 8,
    },
    title: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
    chips: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 6,
    },
    shortLineRoom: {
      marginHorizontal: -PHONE_PAGE_SIDE,
    },
    shortLine: {
      gap: 6,
      paddingHorizontal: PHONE_PAGE_SIDE,
      // Room for the ring of the keys.
      paddingVertical: 5,
    },
    chip: {
      height: 34,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 9,
      paddingEnd: 12,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    pickedChip: {
      borderColor: design.foreground,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    pickedName: {
      color: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
