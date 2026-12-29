import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function HundredSquaresPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.roundingNote} title={copy.roundingTitle}>
        <SampleCase line={copy.thirdsLine} name={copy.thirdsName} span="half">
          <HundredSquares label={copy.thirdsLabel} parts={copy.thirdsParts} />
        </SampleCase>

        <SampleCase api={copy.tinyApi} name={copy.tinyName} span="half">
          <HundredSquares
            defaultValue={copy.tinyOpen}
            label={copy.tinyLabel}
            parts={copy.tinyParts}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <HundredSquares
            label={copy.manyLabel}
            mostParts={4}
            parts={copy.manyParts}
          />
        </SampleCase>

        <SampleCase line={copy.belowLine} name={copy.belowName} span="half">
          <HundredSquares label={copy.belowLabel} parts={copy.belowParts} />
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={looks.fullWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <HundredSquares
                label={copy.rightToLeftLabel}
                parts={copy.rightToLeftParts}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <HundredSquares label={copy.oneLabel} parts={copy.oneParts} />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <HundredSquares label={copy.emptyLabel} parts={[]} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
})
