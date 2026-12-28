import { describe, expect, it } from 'vitest'
import {
  clientName,
  listOfferedSlots,
  listVisits,
  readDate,
  staff,
} from './salon'
import {
  firstStory,
  goOnWithStory,
  pickVisitService,
  readBookedVisit,
  writePriceLater,
  writeStory,
} from './story'

const COLOR_AND_CUT = 1

const colorStory = goOnWithStory(firstStory, {
  kind: 'service chosen',
  place: COLOR_AND_CUT,
})

function listFreeStarts(story: typeof firstStory) {
  const slots = listOfferedSlots(pickVisitService(story), story.services, null)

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
    const facts = writeStory(
      '{service}, {minutes}, {price}, {deposit}',
      colorStory,
    )
    const later = writePriceLater(pickVisitService(colorStory))

    expect(facts).toBe('Color and cut, 90, $120, $30')
    expect(later).toBe('$90')
  })

  it('shows the chosen service in the diary of the owner', function checkDiary() {
    const visits = listVisits(
      readDate(colorStory.start),
      colorStory.services,
      readBookedVisit(colorStory),
    )

    const visit = visits.find(function isStoryVisit({ client }) {
      return client == clientName
    })

    expect(visit?.service.name).toBe('Color and cut')
    expect(Number(visit?.to) - Number(visit?.from)).toBe(90)
  })

  it('starts with a time that is free for every service and person', function checkFirstTimes() {
    for (const place of firstStory.services.keys()) {
      for (const { id: staffId } of staff) {
        const withPerson = goOnWithStory(firstStory, {
          kind: 'person chosen',
          staffId,
        })

        const story = goOnWithStory(withPerson, {
          kind: 'service chosen',
          place,
        })

        expect(listFreeStarts(story)).toContain(story.start.getTime())
      }
    }
  })

  it('does not offer the time of the visit again when it is moved', function checkMove() {
    const slots = listOfferedSlots(
      pickVisitService(colorStory),
      colorStory.services,
      readBookedVisit(colorStory),
    )

    const ownSlot = slots.find(function isOwn({ start }) {
      return start.getTime() == colorStory.start.getTime()
    })

    expect(ownSlot?.taken).toBe(true)
  })

  it('shows clients the price and the picture that the owner set', function checkOwner() {
    const withPrice = goOnWithStory(colorStory, {
      kind: 'price changed',
      place: COLOR_AND_CUT,
      price: 150,
    })

    const withoutPicture = goOnWithStory(withPrice, {
      kind: 'picture changed',
      place: COLOR_AND_CUT,
      picture: null,
    })

    expect(pickVisitService(withoutPicture).price).toBe(150)
    expect(pickVisitService(withoutPicture).picture).toBeNull()
    expect(withoutPicture.services[0]).toEqual(firstStory.services[0])
  })
})
