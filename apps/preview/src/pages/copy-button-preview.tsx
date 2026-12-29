import { StyleSheet, Text, View } from 'react-native'
import { CopyButton, type CopyButtonSize } from 'touchmade/copy-button'
import { design } from 'touchmade/design'

import copy from '@/copy/copy-button.json'
import { copyOnDevice } from '@/docs/copy-on-device'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const SIZES: readonly CopyButtonSize[] = ['sm', 'md', 'lg']

export function CopyButtonPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.looksNote} title={copy.looksTitle}>
        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <CopyButton
            words={{ copied: copy.wordsCopied }}
            entrance="none"
            label={copy.wordsLabel}
            text={copy.wordsText}
            onCopy={copyOnDevice}
          />
        </SampleCase>

        <SampleCase api={copy.iconApi} name={copy.iconName} span="half">
          <View style={looks.discount}>
            <Text style={looks.code}>{copy.iconText}</Text>
            <CopyButton
              entrance="none"
              label={copy.iconLabel}
              text={copy.iconText}
              variant="icon"
              onCopy={copyOnDevice}
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.sizesApi} name={copy.sizesName} span="half">
          <View style={looks.sizes}>{SIZES.map(showSize)}</View>
        </SampleCase>

        <SampleCase api={copy.offApi} name={copy.offName} span="half">
          <CopyButton
            disabled={true}
            entrance="none"
            label={copy.offLabel}
            text={copy.link}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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

const looks = StyleSheet.create({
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
