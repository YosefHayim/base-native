import { describe, expect, it } from 'vitest'

import {
  type FilledStory,
  isFarEnough,
  isStorySeen,
  listStoriesWithSlides,
  pickBeside,
  pickCardSize,
  pickOpenSlide,
  readDrag,
  readPressStep,
} from './story-viewer-rules'

const story: FilledStory = {
  id: 'ines',
  name: 'Ines',
  slides: [
    { id: 'wheel', label: 'A bowl' },
    { id: 'shelf', label: 'Vases' },
  ],
}

describe('where a story opens', function describeOpening() {
  it('starts at the first slide nobody saw yet', function startUnseen() {
    expect(pickOpenSlide(story, {}, []).id).toBe('wheel')
    expect(pickOpenSlide(story, {}, ['wheel']).id).toBe('shelf')
  })

  it('starts over when every slide was seen', function startOver() {
    expect(pickOpenSlide(story, {}, ['wheel', 'shelf']).id).toBe('wheel')
  })

  it('goes on where it was left, seen or not', function goOn() {
    expect(pickOpenSlide(story, { ines: 'shelf' }, []).id).toBe('shelf')
  })

  it('shows another slide when the one it was left at is gone', function survive() {
    expect(pickOpenSlide(story, { ines: 'removed' }, []).id).toBe('wheel')
  })
})

describe('the order of stories', function describeOrder() {
  it('ends before the first and after the last', function endAtBothSides() {
    expect(pickBeside(story.slides, 'wheel', 'later')?.id).toBe('shelf')
    expect(pickBeside(story.slides, 'shelf', 'earlier')?.id).toBe('wheel')
    expect(pickBeside(story.slides, 'wheel', 'earlier')).toBeUndefined()
    expect(pickBeside(story.slides, 'shelf', 'later')).toBeUndefined()
  })

  it('has nothing beside a slide that was removed', function ignoreRemoved() {
    expect(pickBeside(story.slides, 'removed', 'later')).toBeUndefined()
  })

  it('leaves out people without slides', function leaveOutEmpty() {
    const empty = { id: 'marta', name: 'Marta', slides: [] }

    expect(listStoriesWithSlides([empty, story])).toEqual([story])
  })

  it('is seen only when all its slides are', function seenAsAWhole() {
    expect(isStorySeen(story, ['wheel'])).toBe(false)
    expect(isStorySeen(story, ['wheel', 'shelf'])).toBe(true)
  })
})

describe('what a finger means', function describeFinger() {
  it('waits until it moves on purpose', function waitForMove() {
    expect(readDrag({ across: 5, down: -4 })).toBeNull()
  })

  it('turns sideways and pulls down, but never up', function readDirections() {
    expect(readDrag({ across: -20, down: 6 })).toBe('turn')
    expect(readDrag({ across: 6, down: 20 })).toBe('pull')
    expect(readDrag({ across: 0, down: -40 })).toBeNull()
  })

  it('goes back only from the first third', function readThirds() {
    expect(readPressStep(100, 390)).toBe('earlier')
    expect(readPressStep(195, 390)).toBe('later')
  })

  it('needs a quarter of the way or a quick flick', function readEnd() {
    const slow = { milliseconds: 900, size: 400 }

    expect(isFarEnough({ ...slow, distance: 90 })).toBe(false)
    expect(isFarEnough({ ...slow, distance: 110 })).toBe(true)
    expect(isFarEnough({ distance: 60, milliseconds: 80, size: 400 })).toBe(
      true,
    )
    expect(isFarEnough({ distance: 12, milliseconds: 10, size: 400 })).toBe(
      false,
    )
  })
})

describe('the size of the card', function describeCard() {
  it('gives a phone the whole screen', function fillPhone() {
    expect(pickCardSize({ width: 390, height: 844 })).toBeNull()
  })

  it('stays inside a low window and is never higher than 800', function fit() {
    expect(pickCardSize({ width: 1200, height: 704 })).toEqual({
      width: 360,
      height: 640,
    })
    expect(pickCardSize({ width: 2000, height: 1400 })?.height).toBe(800)
  })
})
