import { Button } from 'base-native/button'
import { Illustration } from 'base-native/illustration'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/illustrations.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function IllustrationsShowcase() {
  const [isAdded, setIsAdded] = useState(false)

  function handleToggle() {
    const willBeAdded = isAdded == false

    setIsAdded(willBeAdded)
  }

  return (
    <ShowcaseSheet>
      <Receipts isAdded={isAdded} onPress={handleToggle} />
    </ShowcaseSheet>
  )
}

interface ReceiptsProps {
  isAdded: boolean
  onPress: () => void
}

function Receipts({ isAdded, onPress }: ReceiptsProps) {
  if (isAdded) {
    return (
      <View style={looks.stack}>
        <Text style={looks.title}>{copy.showcaseReceipt}</Text>
        <Text style={looks.line}>{copy.showcaseReceiptLine}</Text>
        <Button
          label={copy.showcaseRemove}
          variant="outline"
          onPress={onPress}
        />
      </View>
    )
  }

  return (
    <View style={looks.stack}>
      <Illustration entrance="none" subject="documents" />
      <Text style={looks.title}>{copy.showcaseEmpty}</Text>
      <Text style={looks.line}>{copy.showcaseEmptyLine}</Text>
      <Button label={copy.showcaseAdd} onPress={onPress} />
    </View>
  )
}

const looks = StyleSheet.create({
  stack: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: theme.foreground,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 14,
    textAlign: 'center',
  },
})
