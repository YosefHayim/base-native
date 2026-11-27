import { describe, expect, test } from 'vitest'

import { pickNextFaqOpenIds, readFaqTraits } from './marketing-faq-sections'

function closesTheOnlyOpenQuestion() {
  const nextOpenIds = pickNextFaqOpenIds(['billing'], 'billing', false)

  expect(nextOpenIds).toEqual([])
}

function replacesTheOpenQuestionInSingleMode() {
  const nextOpenIds = pickNextFaqOpenIds(['billing'], 'shipping', false)

  expect(nextOpenIds).toEqual(['shipping'])
}

function closesThePressedQuestionInMultipleMode() {
  const nextOpenIds = pickNextFaqOpenIds(
    ['billing', 'shipping'],
    'billing',
    true,
  )

  expect(nextOpenIds).toEqual(['shipping'])
}

function keepsOtherQuestionsOpenWhenOpeningInMultipleMode() {
  const nextOpenIds = pickNextFaqOpenIds(['billing'], 'shipping', true)

  expect(nextOpenIds).toEqual(['billing', 'shipping'])
}

function doesNotMutateTheGivenOpenQuestions() {
  const openIds = ['billing', 'shipping']

  pickNextFaqOpenIds(openIds, 'shipping', true)

  expect(openIds).toEqual(['billing', 'shipping'])
}

function describePickNextFaqOpenIds() {
  test(
    'closes the open question when it is pressed in single mode',
    closesTheOnlyOpenQuestion,
  )
  test(
    'replaces the open question when another is pressed in single mode',
    replacesTheOpenQuestionInSingleMode,
  )
  test(
    'closes the pressed question without touching the others in multiple mode',
    closesThePressedQuestionInMultipleMode,
  )
  test(
    'appends the pressed question when it is closed in multiple mode',
    keepsOtherQuestionsOpenWhenOpeningInMultipleMode,
  )
  test(
    'does not mutate the given open questions',
    doesNotMutateTheGivenOpenQuestions,
  )
}

describe('pickNextFaqOpenIds', describePickNextFaqOpenIds)

function mapsSingleAccordionToChevronList() {
  expect(readFaqTraits('accordion01')).toEqual({
    indicator: 'chevron',
    interaction: 'accordion',
    isBranded: false,
    isMultiple: false,
    layout: 'list',
  })
}

function mapsBrandAccordionToPlusCards() {
  expect(readFaqTraits('accordionBrand02')).toEqual({
    indicator: 'plus',
    interaction: 'accordion',
    isBranded: true,
    isMultiple: true,
    layout: 'cards',
  })
}

function mapsSimpleDesignToDirectAnswers() {
  const traits = readFaqTraits('simple03')

  expect(traits.interaction).toBe('simple')
  expect(traits.indicator).toBe('none')
}

function describeReadFaqTraits() {
  test(
    'maps a single accordion to a chevron list',
    mapsSingleAccordionToChevronList,
  )
  test(
    'maps a brand accordion to plus cards that keep several open',
    mapsBrandAccordionToPlusCards,
  )
  test(
    'maps a simple design to direct answers',
    mapsSimpleDesignToDirectAnswers,
  )
}

describe('readFaqTraits', describeReadFaqTraits)
