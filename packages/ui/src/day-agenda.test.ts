import { describe, expect, it } from 'vitest'

import {
  type AgendaEvent,
  changeTimes,
  isInDay,
  placeEvents,
  readPressedTime,
  readSlotEnd,
  writeTime,
} from './day-agenda-places'

const day = { from: 540, to: 1080 }
const limits = { step: 15, shortest: 15, day }

function makeEvent(id: string, from: number, to: number): AgendaEvent {
  return { id, title: id, from, to }
}

function listPlaces(events: AgendaEvent[]) {
  return placeEvents(events, 15).map(function describePlace(place) {
    return [place.event.id, place.start, place.share]
  })
}

describe('moving an event', function describeMoving() {
  it('goes to the nearest quarter hour and keeps its length', function check() {
    const times = changeTimes(
      { from: 600, to: 645 },
      { ...limits, grip: 'all', minutes: 22 },
    )

    expect(times).toEqual({ from: 615, to: 660 })
  })

  it('stays inside the shown day', function check() {
    const times = { from: 600, to: 645 }

    expect(
      changeTimes(times, { ...limits, grip: 'all', minutes: -500 }),
    ).toEqual({ from: 540, to: 585 })
    expect(
      changeTimes(times, { ...limits, grip: 'all', minutes: 900 }),
    ).toEqual({ from: 1035, to: 1080 })
  })

  it('leaves an odd time alone when it was only lifted', function check() {
    const times = { from: 607, to: 640 }

    expect(changeTimes(times, { ...limits, grip: 'all', minutes: 0 })).toEqual(
      times,
    )
  })

  it('does not shorten an event that began before the day', function check() {
    const times = changeTimes(
      { from: 500, to: 600 },
      { ...limits, grip: 'all', minutes: -60 },
    )

    expect(times).toEqual({ from: 500, to: 600 })
  })
})

describe('changing the length', function describeLength() {
  it('moves only the end', function check() {
    const times = changeTimes(
      { from: 600, to: 645 },
      { ...limits, grip: 'end', minutes: 31 },
    )

    expect(times).toEqual({ from: 600, to: 675 })
  })

  it('never gets shorter than one step or longer than the day', function check() {
    const times = { from: 600, to: 645 }

    expect(
      changeTimes(times, { ...limits, grip: 'end', minutes: -300 }),
    ).toEqual({ from: 600, to: 615 })
    expect(
      changeTimes(times, { ...limits, grip: 'end', minutes: 900 }),
    ).toEqual({ from: 600, to: 1080 })
  })
})

describe('events at the same time', function describeCrowd() {
  it('stand side by side, and alone they take the whole width', function check() {
    const places = listPlaces([
      makeEvent('cut', 600, 660),
      makeEvent('colour', 630, 720),
      makeEvent('beard', 720, 750),
    ])

    expect(places).toEqual([
      ['cut', 0, 0.5],
      ['colour', 0.5, 0.5],
      ['beard', 0, 1],
    ])
  })

  it('take the empty room beside them', function check() {
    const places = listPlaces([
      makeEvent('long', 540, 720),
      makeEvent('first', 540, 600),
      makeEvent('second', 540, 600),
      makeEvent('late', 660, 720),
    ])

    expect(places[3]).toEqual(['late', 1 / 3, 2 / 3])
  })

  it('count a very short event as high as it is drawn', function check() {
    const places = listPlaces([
      makeEvent('call', 600, 605),
      makeEvent('next', 610, 660),
    ])

    expect(places).toEqual([
      ['call', 0, 0.5],
      ['next', 0.5, 0.5],
    ])
  })
})

describe('the shown day', function describeDay() {
  it('takes a press at the quarter hour it is in', function check() {
    expect(readPressedTime(629, 15, day)).toBe(615)
    expect(readPressedTime(630, 15, day)).toBe(630)
    expect(readPressedTime(1080, 15, day)).toBe(1065)
  })

  it('offers half an hour, or less when an event comes first', function check() {
    const events = [makeEvent('colour', 645, 700)]

    expect(readSlotEnd(555, events, day)).toBe(585)
    expect(readSlotEnd(630, events, day)).toBe(645)
  })

  it('leaves out events that end as it begins', function check() {
    expect(isInDay({ from: 480, to: 540 }, day)).toBe(false)
    expect(isInDay({ from: 480, to: 541 }, day)).toBe(true)
  })

  it('writes the minutes with two digits', function check() {
    expect(writeTime(545)).toBe('9:05')
  })
})
