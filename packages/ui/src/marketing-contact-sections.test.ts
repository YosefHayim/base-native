import { describe, expect, test } from 'vitest'

import {
  isContactDraftComplete,
  type MarketingContactDraft,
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
