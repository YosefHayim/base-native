import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import { RotatingWords } from 'touchmade/rotating-words'

import copy from '@/copy/rotating-words.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function RotatingWordsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.roomNote} title={copy.roomTitle}>
        <SampleCase api={copy.startApi} name={copy.startName} span="full">
          <RotatingWords
            sentence={copy.startSentence}
            words={copy.startWords}
          />
        </SampleCase>

        <SampleCase api={copy.centerApi} name={copy.centerName} span="half">
          <RotatingWords
            align="center"
            sentence={copy.centerSentence}
            words={copy.centerWords}
          />
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={looks.wide}>
            <DirectionProvider direction="rtl" entrance="none">
              <RotatingWords
                sentence={copy.rightToLeftSentence}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <SampleCase api={copy.fadeApi} name={copy.fadeName} span="half">
          <RotatingWords
            align="center"
            effect="fade"
            sentence={copy.fadeSentence}
            size="md"
            words={copy.fadeWords}
          />
        </SampleCase>

        <SampleCase api={copy.endApi} name={copy.endName} span="half">
          <DinnerNews />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function DinnerNews() {
  const [timesShown, setTimesShown] = useState(0)

  function showAgain() {
    setTimesShown(timesShown + 1)
  }

  return (
    <View style={looks.dinner}>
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

const looks = StyleSheet.create({
  wide: {
    width: '100%',
  },
  dinner: {
    width: '100%',
    alignItems: 'flex-start',
    gap: 16,
  },
})
