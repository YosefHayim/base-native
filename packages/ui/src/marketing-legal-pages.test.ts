import { describe, expect, test } from 'vitest'

import {
  type LegalSection,
  listLegalSectionIds,
  pickLegalLayout,
  readCurrentLegalSectionId,
} from './marketing-legal-pages'

const SECTIONS: readonly LegalSection[] = [
  {
    id: 'scope',
    title: 'Scope',
    paragraphs: ['The first paragraph.'],
    bullets: ['One bullet'],
  },
  {
    id: 'choices',
    title: 'Choices',
    paragraphs: ['The second paragraph.'],
    bullets: [],
  },
]

function listsSectionIdsInDocumentOrder() {
  expect(listLegalSectionIds(SECTIONS)).toEqual(['scope', 'choices'])
}

function keepsAnActiveIdThatBelongsToTheDocument() {
  expect(readCurrentLegalSectionId(SECTIONS, 'choices')).toBe('choices')
}

function fallsBackToTheFirstSectionWhenTheActiveIdIsMissing() {
  expect(readCurrentLegalSectionId(SECTIONS, 'removed')).toBe('scope')
}

function throwsWhenTheDocumentHasNoSections() {
  function readEmptySections() {
    readCurrentLegalSectionId([], 'scope')
  }

  expect(readEmptySections).toThrow('Legal page needs at least one section')
}

function mapsEveryPageToItsOwnReadingLayout() {
  expect(pickLegalLayout('privacy')).toBe('indexed')
  expect(pickLegalLayout('terms')).toBe('plain')
  expect(pickLegalLayout('cookies')).toBe('cards')
  expect(pickLegalLayout('refunds')).toBe('split')
  expect(pickLegalLayout('accessibility')).toBe('banded')
}

function describeLegalSectionHelpers() {
  test('lists section ids in document order', listsSectionIdsInDocumentOrder)
  test(
    'keeps an active id that belongs to the document',
    keepsAnActiveIdThatBelongsToTheDocument,
  )
  test(
    'falls back to the first section when the active id is missing',
    fallsBackToTheFirstSectionWhenTheActiveIdIsMissing,
  )
  test(
    'throws when the document has no sections',
    throwsWhenTheDocumentHasNoSections,
  )
}

function describeLegalLayoutHelper() {
  test(
    'maps every page to its own reading layout',
    mapsEveryPageToItsOwnReadingLayout,
  )
}

describe('legal section helpers', describeLegalSectionHelpers)
describe('pickLegalLayout', describeLegalLayoutHelper)
