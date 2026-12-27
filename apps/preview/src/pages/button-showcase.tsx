import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/showcases.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function ButtonShowcase() {
  const [isDeleted, setIsDeleted] = useState(false)

  function handleDelete() {
    setIsDeleted(true)
  }

  function handleRestore() {
    setIsDeleted(false)
  }

  if (isDeleted) {
    return (
      <ShowcaseSheet view="deleted">
        <View style={looks.words}>
          <Text style={looks.title}>{copy.albumDeleted}</Text>
          <Text style={looks.line}>{copy.albumDeletedLine}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.albumRestore}
          size="lg"
          onPress={handleRestore}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet view="album">
      <View style={looks.words}>
        <Text style={looks.title}>{copy.albumTitle}</Text>
        <Text style={looks.line}>{copy.albumLine}</Text>
      </View>

      <View style={looks.buttons}>
        <Button
          entrance="none"
          label={copy.albumDelete}
          size="lg"
          variant="destructive"
          onPress={handleDelete}
        />
        <Button
          entrance="none"
          label={copy.albumKeep}
          size="lg"
          variant="secondary"
        />
      </View>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 6,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  buttons: {
    gap: 10,
  },
})
