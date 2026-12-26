import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  isContactDraftComplete,
  isContactEmailUsable,
  type MarketingContactDraft,
  MarketingContactSection,
  pickContactProblem,
} from './marketing-contact-sections'

const REQUIRED_IDS = ['name', 'email']

function makeDraft(
  fields: Readonly<Record<string, string>>,
  message: string,
): MarketingContactDraft {
  return { fields, message }
}

function returnsFalseWhenEveryValueIsMissing() {
  const draft = makeDraft({}, '')

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(false)
}

function returnsFalseWhenMessageIsMissing() {
  const draft = makeDraft({ email: 'jane@example.com', name: 'Jane' }, '')

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(false)
}

function returnsFalseWhenARequiredFieldIsBlank() {
  const draft = makeDraft({ email: '', name: 'Jane' }, 'Please call me')

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(false)
}

function ignoresWhitespaceOnlyValues() {
  const draft = makeDraft({ email: '   ', name: 'Jane' }, 'Please call me')

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(false)
}

function ignoresFieldsThatAreNotRequired() {
  const draft = makeDraft(
    { company: '', email: 'jane@example.com', name: 'Jane' },
    'Please call me',
  )

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(true)
}

function returnsTrueWhenEveryRequiredValueHasText() {
  const draft = makeDraft(
    { email: 'jane@example.com', name: 'Jane' },
    'Please call me',
  )

  const isComplete = isContactDraftComplete(draft, REQUIRED_IDS)

  expect(isComplete).toBe(true)
}

function describeIsContactDraftComplete() {
  test(
    'returns false when every value is missing',
    returnsFalseWhenEveryValueIsMissing,
  )
  test(
    'returns false when the message is missing',
    returnsFalseWhenMessageIsMissing,
  )
  test(
    'returns false when a required field is blank',
    returnsFalseWhenARequiredFieldIsBlank,
  )
  test('ignores whitespace only values', ignoresWhitespaceOnlyValues)
  test('ignores fields that are not required', ignoresFieldsThatAreNotRequired)
  test(
    'returns true when every required value has text',
    returnsTrueWhenEveryRequiredValueHasText,
  )
}

describe('isContactDraftComplete', describeIsContactDraftComplete)

function refusesAnAddressThatCannotBeAnswered() {
  expect(isContactEmailUsable('priya')).toBe(false)
  expect(isContactEmailUsable('priya@juniper')).toBe(false)
  expect(isContactEmailUsable('@juniper.example')).toBe(false)
  expect(isContactEmailUsable('priya nair@juniper.example')).toBe(false)
}

function acceptsAnAddressThatCanBeAnswered() {
  expect(isContactEmailUsable(' priya@juniper.example ')).toBe(true)
}

function describeIsContactEmailUsable() {
  test(
    'refuses an address that cannot be answered',
    refusesAnAddressThatCannotBeAnswered,
  )
  test(
    'accepts an address that can be answered',
    acceptsAnAddressThatCanBeAnswered,
  )
}

describe('isContactEmailUsable', describeIsContactEmailUsable)

function tellsWhyWhenTheCopyHasNoSentence() {
  const sentence = pickContactProblem(undefined)

  expect(sentence).toBe('Fill in every field with a working email.')
}

function keepsTheSentenceFromTheCopy() {
  expect(pickContactProblem('Please check your email.')).toBe(
    'Please check your email.',
  )
}

function describeRefusedContactForm() {
  test(
    'tells the person why when the copy has no sentence',
    tellsWhyWhenTheCopyHasNoSentence,
  )
  test('keeps the sentence from the copy', keepsTheSentenceFromTheCopy)
}

function tellsTheAppWhichLinkWasPressed() {
  const onLinkPress = vi.fn()
  const copy = {
    eyebrow: 'Hello',
    title: 'Write to us',
    description: 'We answer.',
    submitLabel: 'Send',
    linkAction: 'Go',
    confirmation: 'Sent.',
    messageLabel: 'Message',
    messagePlaceholder: 'Say hello',
    imageLabel: 'Studio',
    mapLabel: 'Office',
    mapCaption: 'Lisbon',
    linksTitle: 'Direct lines',
    officeTitle: 'Office',
    officeDetail: 'Lisbon',
    hoursTitle: 'Hours',
    hoursDetail: '9 to 5',
    fields: [],
    links: [{ id: 'sales', label: 'Sales', detail: 'New business' }],
    items: [],
    tabs: [],
  }
  const section = MarketingContactSection({
    copy,
    layout: 'simpleLinks',
    onLinkPress,
  })

  pressButton(section, 'Go')

  expect(onLinkPress).toHaveBeenCalledWith('sales')
}

test('tells the app which link was pressed', tellsTheAppWhichLinkWasPressed)

describe('a refused contact form', describeRefusedContactForm)
