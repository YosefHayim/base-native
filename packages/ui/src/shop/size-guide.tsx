import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useLocale } from '../design/locale'
import { Announcement } from '../device/announcement'
import { NumberField } from '../fields/number-field'
import { useOwnValue } from '../hooks/use-own-value'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Tabs, TabsList, TabsTrigger } from '../navigation/tabs'
import { Text } from '../words-and-labels/text'
import { SizeAnswer } from './size-guide-answer'
import {
  adviseSize,
  type BodyMeasure,
  type GuideSize,
  listSuggestedSizes,
  type Measurements,
  readFirstMeasurement,
  readShownAmount,
  type SizeUnit,
  takeOtherUnit,
  toCentimeters,
} from './size-guide-rules'
import { SizeTable } from './size-guide-table'
import {
  englishSizeGuideWords,
  type SizeGuideWords,
  writeAdvice,
  writeUnit,
} from './size-guide-words'

export type {
  BodyMeasure,
  GuideSize,
  Measurements,
  SizeAdvice,
  SizeRange,
  SizeUnit,
} from './size-guide-rules'
export { adviseSize } from './size-guide-rules'

interface SizeGuideProps {
  // Such as "Shirt sizes".
  label: string
  measures: readonly BodyMeasure[]
  // From the smallest to the largest.
  sizes: readonly GuideSize[]
  // The size that is chosen. Null is none.
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (sizeId: string) => void
  // In centimeters, whichever unit is shown.
  measurements?: Measurements
  defaultMeasurements?: Measurements
  onMeasurementsChange?: (measurements: Measurements) => void
  unit?: SizeUnit
  defaultUnit?: SizeUnit
  onUnitChange?: (unit: SizeUnit) => void
  locale?: string
  words?: SomeWords<SizeGuideWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const NOTHING_MEASURED: Measurements = {}
const STEP = 0.5
// Longer than any body.
const LONGEST_CENTIMETERS = 300

export function SizeGuide({
  label,
  measures,
  sizes,
  value,
  defaultValue = null,
  onValueChange,
  measurements: passedMeasurements,
  defaultMeasurements = NOTHING_MEASURED,
  onMeasurementsChange,
  unit: passedUnit,
  defaultUnit = 'cm',
  onUnitChange,
  locale: passedLocale,
  words: passedWords,
  style,
  entrance,
}: SizeGuideProps) {
  const styles = useStyles(createStyles)
  const words = useWords('sizeGuide', englishSizeGuideWords, passedWords)
  const locale = useLocale(passedLocale)
  const vibrate = useVibration()
  const [chosenId, setChosenId] = useOwnValue<string | null, string>(
    value,
    defaultValue,
    onValueChange,
  )
  const [measurements, setMeasurements] = useOwnValue(
    passedMeasurements,
    defaultMeasurements,
    onMeasurementsChange,
  )
  const [unit, setUnit] = useOwnValue(passedUnit, defaultUnit, onUnitChange)

  const advice = adviseSize({ measures, sizes, measurements, unit })
  const suggestedSizes = listSuggestedSizes(advice)
  const suggestedIds = suggestedSizes.map(function readId(size) {
    return size.id
  })
  const { title, line } = writeAdvice({
    advice,
    unit,
    measurements,
    words,
    locale,
  })
  let wantedUnit: SizeUnit | null = null

  if (advice.kind == 'other-unit') {
    wantedUnit = advice.unit
  }

  function chooseSize(sizeId: string) {
    if (sizeId == chosenId) {
      return
    }

    vibrate('tick')
    setChosenId(sizeId)
  }

  function chooseUnit(nextUnit: string) {
    if (nextUnit == 'cm' || nextUnit == 'in') {
      setUnit(nextUnit)
    }
  }

  function changeMeasurement(measureId: string, amount: number | null) {
    const lastMeasurement = measurements[measureId] ?? null

    if (amount == null) {
      setMeasurements({ ...measurements, [measureId]: null })
      return
    }

    let centimeters = toCentimeters(amount, unit)

    if (lastMeasurement == null && amount == STEP) {
      centimeters = readFirstMeasurement({ sizes, measureId, unit })
    }

    setMeasurements({ ...measurements, [measureId]: centimeters })
  }

  function changeToMeantUnit() {
    if (advice.kind != 'other-unit') {
      return
    }

    setMeasurements(takeOtherUnit({ sizes, measurements, unit }))
    setUnit(advice.unit)
  }

  if (sizes.length == 0) {
    return (
      <Entrance preset={entrance} style={[styles.guide, style]}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.emptyLine}>{words.noSizes}</Text>
      </Entrance>
    )
  }

  const spokenAdvice = pickSpokenAdvice(advice.kind, `${title}. ${line}`)

  return (
    <Entrance preset={entrance} style={[styles.guide, style]}>
      <View style={styles.heading}>
        <Text style={styles.label}>{label}</Text>

        {measures.length > 0 && (
          <View accessibilityLabel={words.unit} role="group">
            <Tabs entrance="none" value={unit} onValueChange={chooseUnit}>
              <TabsList>
                <TabsTrigger value="cm">{words.centimeters}</TabsTrigger>
                <TabsTrigger value="in">{words.inches}</TabsTrigger>
              </TabsList>
            </Tabs>
          </View>
        )}
      </View>

      {measures.length > 0 && (
        <>
          <View style={styles.fields}>
            {measures.map(function askForMeasure(measure) {
              const longest = readShownAmount(LONGEST_CENTIMETERS, unit)

              return (
                <View key={measure.id} style={styles.field}>
                  <NumberField
                    decimals={1}
                    {...(measure.how != null && { description: measure.how })}
                    {...(passedLocale != null && { locale: passedLocale })}
                    entrance="none"
                    label={measure.label}
                    max={longest}
                    step={STEP}
                    unit={writeUnit(unit, words)}
                    value={readFieldAmount(measurements[measure.id], unit)}
                    onValueChange={function keepAmount(amount) {
                      changeMeasurement(measure.id, amount)
                    }}
                  />
                </View>
              )
            })}
          </View>

          <Announcement words={spokenAdvice} />

          <SizeAnswer
            chosenId={chosenId}
            line={line}
            name={`${advice.kind} ${suggestedIds.join(' ')}`}
            suggestedSizes={suggestedSizes}
            title={title}
            wantedUnit={wantedUnit}
            words={words}
            onChooseSize={chooseSize}
            onTakeUnit={changeToMeantUnit}
          />
        </>
      )}

      <SizeTable
        chosenId={chosenId}
        label={label}
        locale={locale}
        measurements={measurements}
        measures={measures}
        sizes={sizes}
        suggestedIds={suggestedIds}
        unit={unit}
        words={words}
        onChooseSize={chooseSize}
      />
    </Entrance>
  )
}

function readFieldAmount(
  centimeters: number | null | undefined,
  unit: SizeUnit,
): number | null {
  if (centimeters == null) {
    return null
  }

  return readShownAmount(centimeters, unit)
}

// Before the first number there is nothing new to say.
function pickSpokenAdvice(kind: string, sentence: string): string {
  if (kind == 'no-measures') {
    return ''
  }

  return sentence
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
