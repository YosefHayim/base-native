import { describe, expect, it } from 'vitest'
import { firstServices, listOfferedSlots } from './salon'
import {
  firstStory,
  goOnWithStory,
  pickVisitService,
  writePriceLater,
  writeStory,
} from './story'

const COLOR_AND_CUT = 1

const colorStory = goOnWithStory(firstStory, {
  kind: 'service chosen',
  place: COLOR_AND_CUT,
})

function listFreeStarts(story: typeof firstStory) {
  const service = pickVisitService(story)
  const slots = listOfferedSlots(service)

  return slots
    .filter(function isFree(slot) {
      return slot.taken != true
    })
    .map(function readStart(slot) {
      return slot.start.getTime()
    })
}

describe('one visit through all of the screens', function describeStory() {
  it('carries the chosen service with its length, price and deposit', function checkService() {
    const service = pickVisitService(colorStory)
    const facts = writeStory('{minutes}, {price}, {deposit}', colorStory)
    const later = writePriceLater(service)

    expect(service.name).toBe('Color and cut')
    expect(facts).toBe('90, $120, $30')
    expect(later).toBe('$90')
  })

  it('starts with a time that is free for every service', function checkFirstTimes() {
    for (const place of firstServices.keys()) {
      const story = goOnWithStory(firstStory, {
        kind: 'service chosen',
        place,
      })

      expect(listFreeStarts(story)).toContain(story.start.getTime())
    }
  })
})
