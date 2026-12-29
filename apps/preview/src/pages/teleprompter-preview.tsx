import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { Teleprompter } from 'touchmade/teleprompter'

import copy from '@/copy/teleprompter.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TeleprompterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.speedNote} title={copy.speedTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <Teleprompter
            defaultWordsPerMinute={90}
            size="sm"
            style={looks.prompter}
            text={copy.speech}
          />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <Teleprompter
            size="lg"
            style={looks.prompter}
            text={copy.shortSpeech}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <View style={looks.fullWidth}>
              <Teleprompter style={looks.prompter} text={copy.hebrew} />
            </View>
          </DirectionProvider>
        </SampleCase>

        <SampleCase api={copy.mirroredApi} name={copy.mirroredName} span="half">
          <Teleprompter
            mirrored
            style={looks.prompter}
            text={copy.shortSpeech}
          />
        </SampleCase>

        <SampleCase api={copy.wordApi} name={copy.wordName} span="half">
          <Teleprompter style={looks.prompter} text={copy.longWord} />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <Teleprompter style={looks.prompter} text="" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  prompter: {
    height: 300,
    maxWidth: 420,
  },
  fullWidth: {
    width: '100%',
    alignItems: 'center',
  },
})
