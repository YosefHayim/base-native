import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { NumberField } from '../fields/number-field'
import { Entrance } from '../motion/entrance'
import { Tabs, TabsList, TabsTrigger } from '../navigation/tabs'
import { Text } from '../words-and-labels/text'
import { SizeAnswer } from './size-guide-answer'
import {
  type SizeGuideProps,
  SizeUnitChoice,
  useSizeGuide,
} from './size-guide-parts'
import { SizeTable } from './size-guide-table'

export type {
  BodyMeasure,
  GuideSize,
  Measurements,
  SizeAdvice,
  SizeRange,
  SizeUnit,
} from './size-guide-rules'
export { adviseSize } from './size-guide-rules'

export function SizeGuide(settings: SizeGuideProps) {
  const { label, measures, sizes } = settings
  const styles = useStyles(createStyles)
  const guide = useSizeGuide(settings)
  const whole = [styles.guide, settings.style]

  if (sizes.length == 0) {
    return (
      <Entrance preset={settings.entrance} style={whole}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.emptyLine}>{guide.words.noSizes}</Text>
      </Entrance>
    )
  }

  return (
    <Entrance preset={settings.entrance} style={whole}>
      <View style={styles.heading}>
        <Text style={styles.label}>{label}</Text>

        {measures.length > 0 && (
          <SizeUnitChoice label={guide.words.unit}>
            <Tabs
              entrance="none"
              value={guide.unit}
              onValueChange={guide.chooseUnit}
            >
              <TabsList>
                <TabsTrigger value="cm">{guide.words.centimeters}</TabsTrigger>
                <TabsTrigger value="in">{guide.words.inches}</TabsTrigger>
              </TabsList>
            </Tabs>
          </SizeUnitChoice>
        )}
      </View>

      {measures.length > 0 && (
        <>
          <View style={styles.fields}>
            {measures.map(function askForMeasure(measure) {
              return (
                <View key={measure.id} style={styles.field}>
                  <NumberField {...guide.readField(measure)} entrance="none" />
                </View>
              )
            })}
          </View>

          <Announcement words={guide.spokenAdvice} />

          <SizeAnswer {...guide.answer} />
        </>
      )}

      <SizeTable {...guide.table} label={label} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    guide: {
      width: '100%',
      gap: 16,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
    },
    label: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    emptyLine: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    // Two beside each other where there is room, one below the other on a phone.
    fields: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
    },
    field: {
      flexGrow: 1,
      flexBasis: 220,
    },
  })

  return styles
}

prepareStyles(createStyles)
