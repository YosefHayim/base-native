import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { MoneyFlow } from 'touchmade/money-flow'

import copy from '@/copy/money-flow.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeDollars } from './money-flow-showcase'

export function MoneyFlowPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.balanceNote} title={copy.balanceTitle}>
        <SampleCase line={copy.missingLine} name={copy.missingName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.missingLabel}
            sources={copy.missingSources}
            uses={copy.missingUses}
          />
        </SampleCase>

        <SampleCase line={copy.refundLine} name={copy.refundName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.refundLabel}
            sources={copy.refundSources}
            uses={copy.refundUses}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.manyLabel}
            mostBands={5}
            sources={copy.manySources}
            uses={copy.manyUses}
          />
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={looks.fullWidth}>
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
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <MoneyFlow
            formatValue={writeDollars}
            label={copy.oneLabel}
            sources={copy.oneSources}
            uses={[]}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <MoneyFlow label={copy.emptyLabel} sources={[]} uses={[]} />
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
