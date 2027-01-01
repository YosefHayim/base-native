import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { RankedList } from 'touchmade/ranked-list'
import { writeDollars } from '@/components/charts/money-flow/showcase'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import copy from './words.json'

export function RankedListExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.zeroNote} title={copy.zeroTitle}>
        <ExampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <RankedList
            formatValue={writeDollars}
            label={copy.lossLabel}
            rows={copy.lossRows}
          />
        </ExampleCase>

        <ExampleCase
          line={copy.onlyLossLine}
          name={copy.onlyLossName}
          span="half"
        >
          <RankedList
            formatValue={writeDollars}
            label={copy.onlyLossLabel}
            rows={copy.onlyLossRows}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <RankedList
            label={copy.manyLabel}
            mostRows={3}
            rows={copy.manyRows}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={styles.fullWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <RankedList
                formatValue={writeDollars}
                label={copy.rightToLeftLabel}
                rows={copy.rightToLeftRows}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <RankedList label={copy.oneLabel} rows={copy.oneRows} />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <RankedList label={copy.emptyLabel} rows={[]} />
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
