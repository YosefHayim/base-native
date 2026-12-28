import { describe, expect, it } from 'vitest'

import { englishWords } from './section-footer'
import {
  listChangeIds,
  listChangeLabels,
  pickFooterView,
} from './section-footer-changes'

const nothing = { changeCount: 0, isSaving: false, hasJustSaved: false }

const changes = [
  { id: 'open', label: 'Opens', from: '07:00', to: '07:30' },
  { id: 'close', label: 'Closes', from: '15:00', to: '16:00' },
]

describe('section footer', function describeSectionFooter() {
  it('stays down while nothing changed', function staysDown() {
    expect(pickFooterView(nothing)).toBe('rest')
  })

  it('rises for the first change', function rises() {
    expect(pickFooterView({ ...nothing, changeCount: 1 })).toBe('changed')
  })

  it('stays up until saving ends, also when the app forgets the changes first', function untilSaved() {
    expect(pickFooterView({ ...nothing, isSaving: true })).toBe('changed')
  })

  it('says that it saved, unless something new changed', function saysSaved() {
    expect(pickFooterView({ ...nothing, hasJustSaved: true })).toBe('saved')
    expect(
      pickFooterView({ changeCount: 1, isSaving: false, hasJustSaved: true }),
    ).toBe('changed')
  })

  it('puts every change back at once', function allIds() {
    expect(listChangeIds(changes)).toEqual(['open', 'close'])
  })

  it('names what changed', function names() {
    expect(listChangeLabels(changes)).toBe('Opens, Closes')
    expect(englishWords.changes(2)).toBe('2 changes')
    expect(englishWords.changes(1)).toBe('1 change')
  })
})
