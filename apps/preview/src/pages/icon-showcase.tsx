import { Icon, type IconName } from 'base-native/icon'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/icon.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function IconShowcase() {
  const [bags, setBags] = useState(2)

  function handleLess() {
    const fewerBags = Math.max(1, bags - 1)

    setBags(fewerBags)
  }

  function handleMore() {
    const moreBags = bags + 1

    setBags(moreBags)
  }

  const total = bags * copy.showcasePrice
  const totalLabel = `$${total}`

  return (
    <ShowcaseSheet>
      <View style={looks.row}>
        <View style={looks.words}>
          <Text style={looks.name}>{copy.showcaseProduct}</Text>
          <Text style={looks.total}>{totalLabel}</Text>
        </View>

        <Step label={copy.showcaseLess} name="minus" onPress={handleLess} />
        <Text style={looks.count}>{bags}</Text>
        <Step label={copy.showcaseMore} name="plus" onPress={handleMore} />
      </View>
    </ShowcaseSheet>
  )
}

interface StepProps {
  name: IconName
  label: string
  onPress: () => void
}

function Step({ name, label, onPress }: StepProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={looks.step}
      onPress={onPress}
    >
      <Icon name={name} width={16} />
    </Pressable>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: theme.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  total: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  step: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: theme.border,
  },
  count: {
    minWidth: 20,
    color: theme.foreground,
    fontSize: 15,
    textAlign: 'center',
  },
})
