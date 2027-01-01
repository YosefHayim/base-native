import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { CrossFade } from 'touchmade/cross-fade'
import { design } from 'touchmade/design'
import { Hint } from 'touchmade/hint'

import copy from '@/copy/hint.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function HintShowcase() {
  const [isHintOpen, setIsHintOpen] = useState(true)
  const [isExported, setIsExported] = useState(false)

  function handleExportPress() {
    setIsExported(isExported == false)
    setIsHintOpen(false)
  }

  function handleTipPress() {
    setIsHintOpen(true)
  }

  let status = copy.showcase.ready
  let buttonWords = copy.showcase.exportWords

  if (isExported) {
    status = copy.showcase.exported
    buttonWords = copy.showcase.undo
  }

  return (
    <ShowcaseSheet>
      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcase.title}</Text>
        <CrossFade name={status}>
          <Text style={styles.line}>{status}</Text>
        </CrossFade>
      </View>

      <View style={styles.anchor}>
        <Hint
          entrance="none"
          message={copy.showcase.tip}
          open={isHintOpen}
          onOpenChange={setIsHintOpen}
        >
          <Button
            entrance="none"
            label={buttonWords}
            variant="primary"
            onPress={handleExportPress}
          />
        </Hint>
      </View>

      <Button
        entrance="none"
        label={copy.showcase.again}
        variant="ghost"
        onPress={handleTipPress}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  anchor: {
    minHeight: 100,
    justifyContent: 'flex-end',
  },
})
