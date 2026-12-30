import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { TrendLine } from 'touchmade/trend-line'

import copy from '@/copy/trend-line.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TrendLineExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <ExampleCase
          api={copy.sentenceApi}
          name={copy.sentenceName}
          span="half"
        >
          <Text style={styles.sentence}>
            {copy.sentenceStart}
            <TrendLine
              amounts={copy.sentenceAmounts}
              label={copy.sentenceLabel}
              size="sm"
              style={styles.inSentence}
            />
            {copy.sentenceEnd}
          </Text>
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <TrendLine
            amounts={copy.largeAmounts}
            goodDirection="down"
            label={copy.largeLabel}
            size="lg"
            style={styles.middle}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.tellNote} title={copy.tellTitle}>
        <ExampleCase api={copy.goodApi} name={copy.goodName} span="half">
          <View style={styles.named}>
            <Text style={styles.name}>{copy.goodLabel}</Text>
            <TrendLine
              amounts={copy.goodAmounts}
              goodDirection="down"
              label={copy.goodLabel}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.badApi} name={copy.badName} span="half">
          <View style={styles.named}>
            <Text style={styles.name}>{copy.badLabel}</Text>
            <TrendLine amounts={copy.badAmounts} label={copy.badLabel} />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <View style={styles.named}>
            <Text style={styles.name}>{copy.wordsLabel}</Text>
            <TrendLine
              amounts={copy.wordsAmounts}
              change={copy.wordsChange}
              label={copy.wordsLabel}
            />
          </View>
        </ExampleCase>

        <ExampleCase api={copy.flatApi} name={copy.flatName} span="half">
          <View style={styles.named}>
            <Text style={styles.name}>{copy.flatLabel}</Text>
            <TrendLine amounts={copy.flatAmounts} label={copy.flatLabel} />
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  sentence: {
    color: design.foreground,
    fontSize: 16,
    lineHeight: 28,
  },
  inSentence: {
    // Stands on the middle of the line of text, not on its foot.
    transform: [{ translateY: 4 }],
  },
  middle: {
    alignSelf: 'center',
  },
  named: {
    width: '100%',
    maxWidth: 260,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
  },
})
