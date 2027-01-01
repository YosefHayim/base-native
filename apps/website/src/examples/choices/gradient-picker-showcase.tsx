import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  type Gradient,
  GradientFill,
  GradientPicker,
} from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

const evening: Gradient = { shape: 'straight', ...copy.evening }

export function GradientPickerShowcase() {
  const [cover, setCover] = useState(evening)
  const [isSaved, setIsSaved] = useState(false)

  function toggleSaved() {
    setIsSaved(isSaved == false)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.playlist}>
        <GradientFill style={styles.cover} value={cover} />
        <View style={styles.words}>
          <Text style={styles.title}>{copy.showcaseTitle}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.line}>
            {pickLine(isSaved)}
          </Text>
        </View>
      </View>

      <GradientPicker
        colors={copy.colors}
        disabled={isSaved}
        entrance="none"
        onValueChange={setCover}
        value={cover}
      />

      <SaveButton isSaved={isSaved} onPress={toggleSaved} />
    </ShowcaseSheet>
  )
}

interface SaveButtonProps {
  isSaved: boolean
  onPress: () => void
}

function SaveButton({ isSaved, onPress }: SaveButtonProps) {
  if (isSaved) {
    return (
      <Button
        entrance="none"
        label={copy.showcaseEdit}
        onPress={onPress}
        size="lg"
        variant="outline"
      />
    )
  }

  return (
    <Button
      entrance="none"
      label={copy.showcaseSave}
      onPress={onPress}
      size="lg"
    />
  )
}

function pickLine(isSaved: boolean) {
  if (isSaved) {
    return copy.showcaseSaved
  }

  return copy.showcaseLine
}

const styles = StyleSheet.create({
  playlist: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  cover: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.3,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
