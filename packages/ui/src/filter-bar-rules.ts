export interface FilterOption {
  value: string
  label: string
}

export interface Filter {
  id: string
  // Its name, such as "Paid by". Heads its choices and is read aloud.
  label: string
  // The words in front of the choice, such as "paid by" or "in".
  lead: string
  options: readonly FilterOption[]
  // Several choices at once: "Travel or Food".
  multiple?: boolean
  // Always part of the sentence. It can be changed, but not removed.
  required?: boolean
}

// What is chosen, by the id of the filter. A filter without a choice is left out.
export type FilterChoices = Readonly<Record<string, readonly string[]>>

export interface FilterPhrase {
  filter: Filter
  chosenLabels: readonly string[]
}

// The parts of the sentence. They keep the order of the filters, so the
// sentence reads well no matter what was chosen first.
export function listPhrases(
  filters: readonly Filter[],
  choices: FilterChoices,
): readonly FilterPhrase[] {
  const phrases = filters.map(function writePhrase(filter) {
    return { filter, chosenLabels: listChosenLabels(filter, choices) }
  })

  return phrases.filter(function hasChoice(phrase) {
    return phrase.chosenLabels.length > 0
  })
}

export function listFiltersToAdd(
  filters: readonly Filter[],
  choices: FilterChoices,
): readonly Filter[] {
  return filters.filter(function isLeftOut(filter) {
    return listChosenLabels(filter, choices).length == 0
  })
}

// A choice that the filter no longer offers is not part of the sentence.
function listChosenLabels(
  filter: Filter,
  choices: FilterChoices,
): readonly string[] {
  const chosenValues = choices[filter.id] ?? []

  const chosenOptions = filter.options.filter(function isChosen(option) {
    return chosenValues.includes(option.value)
  })

  return chosenOptions.map(function readLabel(option) {
    return option.label
  })
}

export function chooseOption(
  choices: FilterChoices,
  filter: Filter,
  pressedValue: string,
): FilterChoices {
  if (filter.multiple != true) {
    return { ...choices, [filter.id]: [pressedValue] }
  }

  const chosenValues = choices[filter.id] ?? []

  if (chosenValues.includes(pressedValue) == false) {
    return { ...choices, [filter.id]: [...chosenValues, pressedValue] }
  }

  const keptValues = chosenValues.filter(function isKept(chosenValue) {
    return chosenValue != pressedValue
  })

  if (keptValues.length > 0) {
    return { ...choices, [filter.id]: keptValues }
  }

  if (filter.required == true) {
    return choices
  }

  return removeFilter(choices, filter.id)
}

export function removeFilter(
  choices: FilterChoices,
  removedId: string,
): FilterChoices {
  const keptChoices = Object.entries(choices).filter(function isKept([
    filterId,
  ]) {
    return filterId != removedId
  })

  return Object.fromEntries(keptChoices)
}

export function removeOptionalFilters(
  filters: readonly Filter[],
  choices: FilterChoices,
): FilterChoices {
  let keptChoices = choices

  for (const filter of filters) {
    if (filter.required != true) {
      keptChoices = removeFilter(keptChoices, filter.id)
    }
  }

  return keptChoices
}

// "Travel", "Travel or Food", "Travel, Food or Tools".
export function joinLabels(
  labels: readonly string[],
  joinLastTwo: (earlier: string, last: string) => string,
): string {
  const last = labels.at(-1) ?? ''
  const earlier = labels.slice(0, -1)

  if (earlier.length == 0) {
    return last
  }

  return joinLastTwo(earlier.join(', '), last)
}
