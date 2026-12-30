import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { RotatingWords } from 'touchmade/rotating-words'

import copy from '@/copy/rotating-words.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function RotatingWordsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <ExampleCase api={copy.startApi} name={copy.startName} span="full">
          <RotatingWords
            sentence={copy.startSentence}
            words={copy.startWords}
          />
        </ExampleCase>

        <ExampleCase api={copy.centerApi} name={copy.centerName} span="half">
          <RotatingWords
            align="center"
            sentence={copy.centerSentence}
            words={copy.centerWords}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={styles.wide}>
            <DirectionProvider direction="rtl" entrance="none">
              <RotatingWords
                sentence={copy.rightToLeftSentence}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase api={copy.fadeApi} name={copy.fadeName} span="half">
          <RotatingWords
            align="center"
            effect="fade"
            sentence={copy.fadeSentence}
            size="md"
            words={copy.fadeWords}
          />
        </ExampleCase>

        <ExampleCase api={copy.endApi} name={copy.endName} span="half">
          <DinnerNews />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function DinnerNews() {
  const [timesShown, setTimesShown] = useState(0)

  function showAgain() {
    setTimesShown(timesShown + 1)
  }

  return (
    <View style={styles.dinner}>
      <RotatingWords
        key={timesShown}
        loop={false}
        sentence={copy.endSentence}
        words={copy.endWords}
      />
      <Button
        entrance="none"
        label={copy.again}
        onPress={showAgain}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  wide: {
    width: '100%',
  },
  dinner: {
    width: '100%',
    alignItems: 'flex-start',
    gap: 16,
  },
})
