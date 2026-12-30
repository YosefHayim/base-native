import { StyleSheet, Text, View } from 'react-native'
import { CopyButton, type CopyButtonSize } from 'touchmade/copy-button'
import { design } from 'touchmade/design'

import copy from '@/copy/copy-button.json'
import { copyOnDevice } from '@/docs/component-page/copy-on-device'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SIZES: readonly CopyButtonSize[] = ['sm', 'md', 'lg']

export function CopyButtonExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <CopyButton
            words={{ copied: copy.wordsCopied }}
            entrance="none"
            label={copy.wordsLabel}
            text={copy.wordsText}
            onCopy={copyOnDevice}
          />
        </ExampleCase>

        <ExampleCase api={copy.iconApi} name={copy.iconName} span="half">
          <View style={styles.discount}>
            <Text style={styles.code}>{copy.iconText}</Text>
            <CopyButton
              entrance="none"
              label={copy.iconLabel}
              text={copy.iconText}
              variant="icon"
              onCopy={copyOnDevice}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.sizesApi} name={copy.sizesName} span="half">
          <View style={styles.sizes}>{SIZES.map(showSize)}</View>
        </ExampleCase>

        <ExampleCase api={copy.offApi} name={copy.offName} span="half">
          <CopyButton
            disabled={true}
            entrance="none"
            label={copy.offLabel}
            text={copy.link}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function showSize(size: CopyButtonSize) {
  return (
    <CopyButton
      entrance="none"
      key={size}
      size={size}
      text={copy.sizesText}
      onCopy={copyOnDevice}
    />
  )
}

const styles = StyleSheet.create({
  discount: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  code: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '500',
  },
  sizes: {
    alignItems: 'center',
    gap: 8,
  },
})
