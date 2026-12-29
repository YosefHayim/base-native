import { describe, expect, test } from 'vitest'

import { writeSpokenReply } from './spoken-reply'

describe('a screen reader', () => {
  test('hears the answer and the names of everything that is shown below it', () => {
    const spokenReply = writeSpokenReply({
      kind: 'answer',
      words: 'A calendar shows the days.',
      components: [
        { name: 'calendar', installCommand: 'npx touchmade add calendar' },
        { name: 'time-slots', installCommand: 'npx touchmade add time-slots' },
      ],
      pages: [{ address: '/license', title: 'License' }],
    })

    expect(spokenReply).toBe(
      'A calendar shows the days. Shown below: Calendar, Time slots, License',
    )
  })

  test('hears no component that this page doesn’t know, because it isn’t shown', () => {
    const spokenReply = writeSpokenReply({
      kind: 'answer',
      words: 'Look at this.',
      components: [{ name: 'moon-map', installCommand: 'npx' }],
      pages: [],
    })

    expect(spokenReply).toBe('Look at this.')
  })

  test('hears nothing while the assistant is still looking', () => {
    expect(writeSpokenReply(null)).toBe('')
  })
})
