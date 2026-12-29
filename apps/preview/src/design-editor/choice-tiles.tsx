import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareLooks, useLooks } from 'touchmade/design-provider'

import { docsColors } from '@/docs/theme/docs-colors'

interface TileChoice<Id> {
  id: Id
  name: string
  glyph: ReactNode
}

interface ChoiceTilesProps<Id> {
  title: string
  choices: readonly TileChoice<Id>[]
  chosenId: Id
  onChoose: (id: Id) => void
}

export function ChoiceTiles<Id extends string>({
  title,
  choices,
  chosenId,
  onChoose,
}: ChoiceTilesProps<Id>) {
  const looks = useLooks(describeLooks)

  return (
    <View aria-label={title} role="group" style={looks.tiles}>
      {choices.map(function showTile(choice) {
        const isChosen = choice.id == chosenId

        function handlePress() {
          onChoose(choice.id)
        }

        return (
          <Pressable
            accessibilityRole="button"
            aria-pressed={isChosen}
            key={choice.id}
            style={[looks.tile, isChosen && looks.chosenTile]}
            onPress={handlePress}
          >
            {choice.glyph}
            <Text
              numberOfLines={1}
              style={[looks.name, isChosen && looks.chosenName]}
            >
              {choice.name}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    tiles: {
      flexDirection: 'row',
      gap: 8,
    },
    tile: {
      flex: 1,
      height: 64,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    chosenTile: {
      borderColor: design.foreground,
    },
    name: {
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '500',
    },
    chosenName: {
      color: design.foreground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
