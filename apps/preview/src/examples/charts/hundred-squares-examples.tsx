import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { HundredSquares } from 'touchmade/hundred-squares'

import copy from '@/copy/hundred-squares.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function HundredSquaresExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.roundingNote} title={copy.roundingTitle}>
        <ExampleCase line={copy.thirdsLine} name={copy.thirdsName} span="half">
          <HundredSquares label={copy.thirdsLabel} parts={copy.thirdsParts} />
        </ExampleCase>

        <ExampleCase api={copy.tinyApi} name={copy.tinyName} span="half">
          <HundredSquares
            defaultValue={copy.tinyOpen}
            label={copy.tinyLabel}
            parts={copy.tinyParts}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <HundredSquares
            label={copy.manyLabel}
            mostParts={4}
            parts={copy.manyParts}
          />
        </ExampleCase>

        <ExampleCase line={copy.belowLine} name={copy.belowName} span="half">
          <HundredSquares label={copy.belowLabel} parts={copy.belowParts} />
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={styles.fullWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <HundredSquares
                label={copy.rightToLeftLabel}
                parts={copy.rightToLeftParts}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <HundredSquares label={copy.oneLabel} parts={copy.oneParts} />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <HundredSquares label={copy.emptyLabel} parts={[]} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  fullWidth: {
    width: '100%',
  },
})
