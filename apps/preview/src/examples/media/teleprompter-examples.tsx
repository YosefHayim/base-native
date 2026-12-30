import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TeleprompterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Teleprompter
            defaultWordsPerMinute={90}
            size="sm"
            style={styles.prompter}
            text={copy.speech}
          />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Teleprompter
            size="lg"
            style={styles.prompter}
            text={copy.shortSpeech}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <View style={styles.fullWidth}>
              <Teleprompter style={styles.prompter} text={copy.hebrew} />
            </View>
          </DirectionProvider>
        </ExampleCase>

        <ExampleCase
          api={copy.mirroredApi}
          name={copy.mirroredName}
          span="half"
        >
          <Teleprompter
            mirrored
            style={styles.prompter}
            text={copy.shortSpeech}
          />
        </ExampleCase>

        <ExampleCase api={copy.wordApi} name={copy.wordName} span="half">
          <Teleprompter style={styles.prompter} text={copy.longWord} />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <Teleprompter style={styles.prompter} text="" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  prompter: {
    height: 300,
    maxWidth: 420,
  },
  fullWidth: {
    width: '100%',
    alignItems: 'center',
  },
})
