import { Button } from 'base-native/button'
import { theme } from 'base-native/theme'
import { UtilityButton } from 'base-native/utility-buttons'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/utility-buttons.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function UtilityButtonsShowcase() {
  const [isShut, setIsShut] = useState(false)
  const [hint, setHint] = useState(copy.showcaseHint)

  function handleShut() {
    setIsShut(true)
    setHint(copy.showcaseHint)
  }

  function handleShow() {
    setIsShut(false)
  }

  async function handleCopy() {
    // A phone app has no browser clipboard, so this fails there and says so.
    try {
      await navigator.clipboard.writeText(copy.showcasePassword)
      setHint(copy.showcaseCopied)
    } catch (error) {
      console.error({ error })
      setHint(copy.showcaseNotCopied)
    }
  }

  if (isShut) {
    return (
      <ShowcaseSheet>
        <Button
          entrance="none"
          label={copy.showcaseShow}
          variant="outline"
          onPress={handleShow}
        />
      </ShowcaseSheet>
    )
  }

  return (
    <ShowcaseSheet>
      <View style={looks.row}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <UtilityButton
          action="dismiss"
          entrance="none"
          label={copy.dismiss}
          size="small"
          variant="tertiary"
          onPress={handleShut}
        />
      </View>

      <View style={looks.row}>
        <Text selectable style={looks.password}>
          {copy.showcasePassword}
        </Text>
        <UtilityButton
          action="copy"
          entrance="none"
          label={copy.copy}
          onPress={handleCopy}
        />
      </View>

      <Text style={looks.line}>{hint}</Text>
    </ShowcaseSheet>
  )
}

const looks = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  title: {
    color: theme.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  password: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '500',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
})
