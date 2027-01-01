import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { UtilityButton } from 'touchmade/utility-buttons'

import copy from '@/copy/utility-buttons.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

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
      <View style={styles.row}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <UtilityButton
          action="dismiss"
          entrance="none"
          label={copy.dismiss}
          size="sm"
          variant="ghost"
          onPress={handleShut}
        />
      </View>

      <View style={styles.row}>
        <Text selectable style={styles.password}>
          {copy.showcasePassword}
        </Text>
        <UtilityButton
          action="copy"
          entrance="none"
          label={copy.copy}
          onPress={handleCopy}
        />
      </View>

      <Text style={styles.line}>{hint}</Text>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  password: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
