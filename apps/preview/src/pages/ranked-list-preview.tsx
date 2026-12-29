import { StyleSheet, View } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import { RankedList } from 'touchmade/ranked-list'

import copy from '@/copy/ranked-list.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { writeDollars } from './money-flow-showcase'

export function RankedListPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.zeroNote} title={copy.zeroTitle}>
        <SampleCase line={copy.lossLine} name={copy.lossName} span="half">
          <RankedList
            formatValue={writeDollars}
            label={copy.lossLabel}
            rows={copy.lossRows}
          />
        </SampleCase>

        <SampleCase
          line={copy.onlyLossLine}
          name={copy.onlyLossName}
          span="half"
        >
          <RankedList
            formatValue={writeDollars}
            label={copy.onlyLossLabel}
            rows={copy.onlyLossRows}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.amountNote} title={copy.amountTitle}>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="half">
          <RankedList
            label={copy.manyLabel}
            mostRows={3}
            rows={copy.manyRows}
          />
        </SampleCase>

        <SampleCase
          api={copy.rightToLeftApi}
          name={copy.rightToLeftName}
          span="half"
        >
          <View style={looks.fullWidth}>
            <DirectionProvider direction="rtl" entrance="none">
              <RankedList
                formatValue={writeDollars}
                label={copy.rightToLeftLabel}
                rows={copy.rightToLeftRows}
                words={copy.rightToLeftWords}
              />
            </DirectionProvider>
          </View>
        </SampleCase>

        <SampleCase line={copy.oneLine} name={copy.oneName} span="half">
          <RankedList label={copy.oneLabel} rows={copy.oneRows} />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <RankedList label={copy.emptyLabel} rows={[]} />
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
