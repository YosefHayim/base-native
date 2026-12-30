import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { MoneyFlow } from 'touchmade/money-flow'

import copy from '@/copy/money-flow.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { writeDollars } from './money-flow-showcase'

export function MoneyFlowExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.balanceNote} title={copy.balanceTitle}>
        <ExampleCase
          line={copy.missingLine}
          name={copy.missingName}
          span="half"
        >
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.missingLabel}
            sources={copy.missingSources}
            uses={copy.missingUses}
          />
        </ExampleCase>

        <ExampleCase line={copy.refundLine} name={copy.refundName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.refundLabel}
            sources={copy.refundSources}
            uses={copy.refundUses}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.manyLabel}
            mostBands={5}
            sources={copy.manySources}
            uses={copy.manyUses}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={styles.fullWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <MoneyFlow
                formatValue={writeDollars}
                label={copy.rightToLeftLabel}
                sources={copy.rightToLeftSources}
                uses={copy.rightToLeftUses}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>

        <ExampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.oneLabel}
            sources={copy.oneSources}
            uses={[]}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MoneyFlow label={copy.emptyLabel} sources={[]} uses={[]} />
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
