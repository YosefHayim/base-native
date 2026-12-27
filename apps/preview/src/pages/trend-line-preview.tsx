import { design } from 'base-native/design'
import { TrendLine } from 'base-native/trend-line'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/trend-line.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TrendLinePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.placeNote} title={copy.placeTitle}>
        <SampleCase api={copy.sentenceApi} name={copy.sentenceName} span="half">
          <Text style={looks.sentence}>
            {copy.sentenceStart}
            <TrendLine
              amounts={copy.sentenceAmounts}
              label={copy.sentenceLabel}
              size="sm"
              style={looks.inSentence}
            />
            {copy.sentenceEnd}
          </Text>
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <TrendLine
            amounts={copy.largeAmounts}
            goodDirection="down"
            label={copy.largeLabel}
            size="lg"
            style={looks.middle}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.tellNote} title={copy.tellTitle}>
        <SampleCase api={copy.goodApi} name={copy.goodName} span="half">
          <View style={looks.named}>
            <Text style={looks.name}>{copy.goodLabel}</Text>
            <TrendLine
              amounts={copy.goodAmounts}
              goodDirection="down"
              label={copy.goodLabel}
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.badApi} name={copy.badName} span="half">
          <View style={looks.named}>
            <Text style={looks.name}>{copy.badLabel}</Text>
            <TrendLine amounts={copy.badAmounts} label={copy.badLabel} />
          </View>
        </SampleCase>

        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <View style={looks.named}>
            <Text style={looks.name}>{copy.wordsLabel}</Text>
            <TrendLine
              amounts={copy.wordsAmounts}
              change={copy.wordsChange}
              label={copy.wordsLabel}
            />
          </View>
        </SampleCase>

        <SampleCase api={copy.flatApi} name={copy.flatName} span="half">
          <View style={looks.named}>
            <Text style={looks.name}>{copy.flatLabel}</Text>
            <TrendLine amounts={copy.flatAmounts} label={copy.flatLabel} />
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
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
