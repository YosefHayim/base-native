import type { ReactNode } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'
import { useVibration } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { useLocale } from '../../design/locale'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { EntrancePreset } from '../../motion/entrance/entrance'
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
} from './rules'
import {
  englishSizeGuideWords,
  type SizeGuideWords,
  writeAdvice,
  writeUnit,
} from './words'

export interface SizeGuideProps {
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

// The measurements, the unit, the advised size and the chosen one.
export function useSizeGuide({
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
}: SizeGuideProps) {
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

  // Everything a number field needs to ask for one length of the body.
  function readField(measure: BodyMeasure) {
    return {
      decimals: 1,
      ...(measure.how != null && { description: measure.how }),
      ...(passedLocale != null && { locale: passedLocale }),
      label: measure.label,
      max: readShownAmount(LONGEST_CENTIMETERS, unit),
      step: STEP,
      unit: writeUnit(unit, words),
      value: readFieldAmount(measurements[measure.id], unit),
      onValueChange: function keepAmount(amount: number | null) {
        changeMeasurement(measure.id, amount)
      },
    }
  }

  const spokenAdvice = pickSpokenAdvice(advice.kind, `${title}. ${line}`)

  return {
    words,
    unit,
    chooseUnit,
    readField,
    spokenAdvice,
    answer: {
      chosenId,
      line,
      name: `${advice.kind} ${suggestedIds.join(' ')}`,
      suggestedSizes,
      title,
      wantedUnit,
      words,
      onChooseSize: chooseSize,
      onTakeUnit: changeToMeantUnit,
    },
    table: {
      chosenId,
      locale,
      measurements,
      measures,
      sizes,
      suggestedIds,
      unit,
      words,
      onChooseSize: chooseSize,
    },
  }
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

interface SizeUnitChoiceProps {
  label: string
  children: ReactNode
}

// A screen reader names the two units together.
export function SizeUnitChoice({ label, children }: SizeUnitChoiceProps) {
  return (
    <View accessibilityLabel={label} role="group">
      {children}
    </View>
  )
}
