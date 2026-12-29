import { describe, expect, it } from 'vitest'

import {
  findNearestStation,
  findTunedStation,
  listNearLines,
  pullToStation,
  readKeyStops,
  readReach,
  readSignal,
  resistAtEnds,
  settleOnStep,
  walkStations,
} from './radio-tuner-scale'

const sea = { id: 'sea', label: 'Sea', position: 90 }
const night = { id: 'night', label: 'Night', position: 95 }
const city = { id: 'city', label: 'City', position: 96 }
const stations = [night, city, sea]
const scale = { min: 87.5, max: 105, step: 0.1 }

describe('radio tuner', function describeRadioTuner() {
  it('hears nothing where no station is near', function hearsNoise() {
    expect(readSignal(92.5, stations, 0.1)).toBe(0)
    expect(findTunedStation(92.5, stations, 0.1)).toBeNull()
    expect(readSignal(92.5, [], 0.1)).toBe(0)
    expect(findNearestStation(92.5, [])).toBeNull()
  })

  it('hears a station fully when exactly on it', function hearsClearly() {
    expect(readSignal(90, stations, 0.1)).toBe(1)
    expect(findTunedStation(90, stations, 0.1)).toBe(sea)
  })

  it('has not tuned in a station that is only half heard', function halfHeard() {
    expect(readSignal(90.45, stations, 0.1)).toBeCloseTo(0.5)
    expect(findTunedStation(90.45, stations, 0.1)).toBeNull()
  })

  it('two close stations never reach over their middle', function sharesRoom() {
    expect(readReach(night, stations, 0.1)).toBe(0.5)
    expect(readReach(sea, stations, 0.1)).toBeCloseTo(0.9)
  })

  it('holds back near a station and is free beyond it', function pullsSoftly() {
    expect(pullToStation(90.3, stations, 0.1)).toBeCloseTo(90.1)
    expect(pullToStation(89.7, stations, 0.1)).toBeCloseTo(89.9)
    expect(pullToStation(92.5, stations, 0.1)).toBe(92.5)
    expect(pullToStation(92.5, [], 0.1)).toBe(92.5)
  })

  it('rests plain numbers on a line inside the scale', function rests() {
    expect(settleOnStep(90.34, scale)).toBe(90.3)
    expect(settleOnStep(200, scale)).toBe(105)
    expect(settleOnStep(2, { min: 7, max: 33, step: 10 })).toBe(10)
    expect(settleOnStep(99, { min: 7, max: 33, step: 10 })).toBe(30)
  })

  it('gives only a little past an end', function stretches() {
    expect(resistAtEnds(100, scale)).toBe(100)
    expect(resistAtEnds(106, scale)).toBeCloseTo(105.25)
    expect(resistAtEnds(200, scale)).toBeCloseTo(105.5)
  })

  it('draws no line before or after the scale', function endsLines() {
    const lines = listNearLines({ position: 87.6, scale, marksAside: 5 })

    expect(lines).toEqual([875, 876, 877, 878, 879, 880, 881])
  })

  it('walks the stations by their place, not their order', function walks() {
    const fromSea = { stations, position: 90 }

    expect(walkStations({ ...fromSea, stops: 1 })).toBe(night)
    expect(walkStations({ ...fromSea, stops: 2 })).toBe(city)
    expect(walkStations({ ...fromSea, stops: 9 })).toBe(city)
    expect(walkStations({ ...fromSea, stops: -1 })).toBeNull()
    expect(walkStations({ stations, position: 92, stops: -1 })).toBe(sea)
  })

  it('the arrows follow the reading direction', function readsKeys() {
    const key = 'ArrowRight'

    expect(readKeyStops({ key, pageStops: 3, isRightToLeft: false })).toBe(1)
    expect(readKeyStops({ key, pageStops: 3, isRightToLeft: true })).toBe(-1)
    expect(
      readKeyStops({ key: 'PageDown', pageStops: 3, isRightToLeft: true }),
    ).toBe(-3)
    expect(
      readKeyStops({ key: 'Tab', pageStops: 3, isRightToLeft: false }),
    ).toBeNull()
  })
})
