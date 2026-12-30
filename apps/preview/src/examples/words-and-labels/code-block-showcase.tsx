import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockTitle,
} from 'touchmade/code-block'
import { CrossFade } from 'touchmade/cross-fade'

import copy from '@/copy/code-block.json'
import { copyOnDevice } from '@/docs/component-page/copy-on-device'

interface Sample {
  language: string
  fileName: string
  code: string
}

export function CodeBlockShowcase() {
  const [chosenLanguage, setChosenLanguage] = useState('cURL')

  const sample = copy.showcaseSamples.find(function isChosen(candidate) {
    return candidate.language == chosenLanguage
  })

  function showLanguage(candidate: Sample) {
    return (
      <Button
        key={candidate.language}
        entrance="none"
        label={candidate.language}
        onPress={function chooseLanguage() {
          setChosenLanguage(candidate.language)
        }}
        size="sm"
        variant={pickChoiceVariant(candidate.language == chosenLanguage)}
      />
    )
  }

  if (sample == null) {
    return null
  }

  return (
    <View style={styles.stage}>
      <View style={styles.choices}>
        {copy.showcaseSamples.map(showLanguage)}
      </View>

      <CrossFade name={sample.language}>
        <CodeBlock entrance="none" size="sm">
          <CodeBlockHeader>
            <CodeBlockTitle>{sample.fileName}</CodeBlockTitle>
            <CodeBlockActions>
              <CodeBlockCopyButton
                key={sample.language}
                copiedLabel={copy.copiedWord}
                label={copy.copyWord}
                onCopy={copyOnDevice}
                value={sample.code}
              />
            </CodeBlockActions>
          </CodeBlockHeader>

          <CodeBlockContent lineNumbers wrap>
            {sample.code}
          </CodeBlockContent>
        </CodeBlock>
      </CrossFade>
    </View>
  )
}

function pickChoiceVariant(isChosen: boolean) {
  if (isChosen) {
    return 'secondary'
  }

  return 'ghost'
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 520,
    gap: 12,
  },
  choices: {
    flexDirection: 'row',
    gap: 8,
  },
})
