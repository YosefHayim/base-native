// Which value is chosen in each option, such as { color: 'moss', size: '42' }.
export type ProductChoice = Readonly<Record<string, string>>

export interface ProductOptionValue {
  id: string
  label: string
}

export interface ProductOptionValues {
  id: string
  values: readonly ProductOptionValue[]
}

// One thing in the shop's storage: a color in a size.
export interface ProductVariant {
  choice: ProductChoice
  // Whole cents: 12800 is $128.00.
  price: number
  // How many are left. 0 is sold out, and left out there are enough.
  stock?: number | undefined
  // Such as "Back on 12 March".
  note?: string | undefined
}

export type ValueState = 'available' | 'sold-out' | 'not-made'

interface ValueInChoice {
  variants: readonly ProductVariant[]
  choice: ProductChoice
  optionId: string
  valueId: string
}

interface WayOut {
  options: readonly ProductOptionValues[]
  variants: readonly ProductVariant[]
  choice: ProductChoice
  // What somebody pressed last stays as it is.
  keptOptionId: string
}

export function isBuyable(variant: ProductVariant): boolean {
  return variant.stock != 0
}

export function listMissingOptions<Option extends ProductOptionValues>(
  options: readonly Option[],
  choice: ProductChoice,
): Option[] {
  return options.filter(function isMissing(option) {
    return choice[option.id] == null
  })
}

// Options without a choice fit everything.
export function listFittingVariants(
  variants: readonly ProductVariant[],
  choice: ProductChoice,
): ProductVariant[] {
  const chosenValues = Object.entries(choice)

  return variants.filter(function fitsChoice(variant) {
    return chosenValues.every(function hasValue([optionId, valueId]) {
      return variant.choice[optionId] == valueId
    })
  })
}

export function readValueState({
  variants,
  choice,
  optionId,
  valueId,
}: ValueInChoice): ValueState {
  const choiceWithValue = { ...choice, [optionId]: valueId }
  const fittingVariants = listFittingVariants(variants, choiceWithValue)

  if (fittingVariants.length == 0) {
    return 'not-made'
  }

  if (fittingVariants.some(isBuyable)) {
    return 'available'
  }

  return 'sold-out'
}

// The nearest thing one can buy: as few changes as possible, and then the
// nearest value, so from size 46 it goes to 45 and not to 36. What was pressed
// last only gives way when nothing with it can be bought.
export function findWayOut({
  options,
  variants,
  choice,
  keptOptionId,
}: WayOut): ProductVariant | null {
  const buyableVariants = variants.filter(isBuyable)

  const variantsWithPressedValue = buyableVariants.filter(
    function keepsPressedValue(variant) {
      return variant.choice[keptOptionId] == choice[keptOptionId]
    },
  )

  let candidates = variantsWithPressedValue

  if (variantsWithPressedValue.length == 0) {
    candidates = buyableVariants
  }

  let nearestVariant: ProductVariant | null = null
  let fewestSteps = Number.POSITIVE_INFINITY

  for (const variant of candidates) {
    const steps = countSteps({ options, from: choice, to: variant.choice })

    if (steps < fewestSteps) {
      nearestVariant = variant
      fewestSteps = steps
    }
  }

  return nearestVariant
}

interface ChangeOfChoice {
  options: readonly ProductOptionValues[]
  from: ProductChoice
  to: ProductChoice
}

// More than any list of values is long, so one change always beats two.
const STEPS_OF_A_CHANGE = 1000

function countSteps({ options, from, to }: ChangeOfChoice): number {
  let steps = 0

  for (const option of options) {
    if (from[option.id] != to[option.id]) {
      const fromPlace = findValuePlace(option, from[option.id])
      const toPlace = findValuePlace(option, to[option.id])

      steps += STEPS_OF_A_CHANGE + Math.abs(fromPlace - toPlace)
    }
  }

  return steps
}

function findValuePlace(
  option: ProductOptionValues,
  valueId: string | undefined,
): number {
  return option.values.findIndex(function isValue(value) {
    return value.id == valueId
  })
}

// "Moss, 42": the chosen values in the order of the options.
export function writeChoice(
  options: readonly ProductOptionValues[],
  choice: ProductChoice,
): string {
  const labels: string[] = []

  for (const option of options) {
    const chosenValue = option.values.find(function isChosen(value) {
      return value.id == choice[option.id]
    })

    if (chosenValue != null) {
      labels.push(chosenValue.label)
    }
  }

  return labels.join(', ')
}

export interface PriceOfChoice {
  price: number
  // Until everything is chosen, others can cost more.
  isLowest: boolean
}

export function readPrice(
  variants: readonly ProductVariant[],
  choice: ProductChoice,
): PriceOfChoice | null {
  const fittingVariants = listFittingVariants(variants, choice)
  const buyableVariants = fittingVariants.filter(isBuyable)
  let pricedVariants = fittingVariants

  if (buyableVariants.length > 0) {
    pricedVariants = buyableVariants
  }

  const [firstVariant] = pricedVariants

  if (firstVariant == null) {
    return null
  }

  let lowestPrice = firstVariant.price
  let highestPrice = firstVariant.price

  for (const { price } of pricedVariants) {
    lowestPrice = Math.min(lowestPrice, price)
    highestPrice = Math.max(highestPrice, price)
  }

  return { price: lowestPrice, isLowest: lowestPrice != highestPrice }
}

// What another value would change: 2000 is $20.00 more. Null where one of the
// two has no price.
export function readPriceDifference({
  variants,
  choice,
  optionId,
  valueId,
}: ValueInChoice): number | null {
  const priceNow = readPrice(variants, choice)
  const priceWithValue = readPrice(variants, { ...choice, [optionId]: valueId })

  if (priceNow == null || priceWithValue == null) {
    return null
  }

  return priceWithValue.price - priceNow.price
}

export type ChoiceState =
  | { kind: 'incomplete' }
  | { kind: 'not-made' }
  | { kind: 'sold-out'; variant: ProductVariant }
  | { kind: 'few-left'; variant: ProductVariant; stock: number }
  | { kind: 'available'; variant: ProductVariant }

const FEW = 3

interface WholeChoice {
  options: readonly ProductOptionValues[]
  variants: readonly ProductVariant[]
  choice: ProductChoice
}

export function readChoiceState({
  options,
  variants,
  choice,
}: WholeChoice): ChoiceState {
  const [variant] = listFittingVariants(variants, choice)

  if (variant == null) {
    return { kind: 'not-made' }
  }

  if (listMissingOptions(options, choice).length > 0) {
    return { kind: 'incomplete' }
  }

  if (isBuyable(variant) == false) {
    return { kind: 'sold-out', variant }
  }

  if (variant.stock != null && variant.stock <= FEW) {
    return { kind: 'few-left', variant, stock: variant.stock }
  }

  return { kind: 'available', variant }
}

// Rows of the same length, so sizes stand in columns. Six sizes in a place for
// five are two rows of three, not one of five and a lonely one.
export function splitIntoRows<Value>(
  values: readonly Value[],
  mostInARow: number,
): Value[][] {
  const rowCount = Math.ceil(values.length / Math.max(mostInARow, 1))
  const rowLength = Math.ceil(values.length / Math.max(rowCount, 1))
  const rows: Value[][] = []

  for (const [place, value] of values.entries()) {
    const lastRow = rows.at(-1)

    if (lastRow == null || place % rowLength == 0) {
      rows.push([value])
    } else {
      lastRow.push(value)
    }
  }

  return rows
}
