import { expect, test } from 'vitest'

import {
  type ActivityChange,
  listNewChanges,
  placeInPile,
} from './activity-feed-rules'

function makeChange(
  id: string,
  personName: string,
  unread = false,
): ActivityChange {
  return { id, personName, action: 'wrote', timeLabel: '09:00', unread }
}

function listSeenPeople(changes: readonly ActivityChange[]) {
  return placeInPile(changes)
    .filter(function isSeen({ isSeenInPile }) {
      return isSeenInPile
    })
    .map(function readName({ change }) {
      return change.personName
    })
}

test('a person with several changes lies in the pile once', function showsPeopleOnce() {
  const changes = [
    makeChange('4', 'Tom'),
    makeChange('3', 'Maya'),
    makeChange('2', 'Tom'),
    makeChange('1', 'Inès'),
  ]

  expect(listSeenPeople(changes)).toEqual(['Tom', 'Maya', 'Inès'])
})

test('the pile shows three people at most, the newest on top', function showsThree() {
  const changes = [
    makeChange('5', 'Ada'),
    makeChange('4', 'Tom'),
    makeChange('3', 'Maya'),
    makeChange('2', 'Inès'),
    makeChange('1', 'Noa'),
  ]
  const places = placeInPile(changes)

  expect(listSeenPeople(changes)).toEqual(['Ada', 'Tom', 'Maya'])
  expect(places.at(0)?.depth).toBe(0)
  expect(places.at(4)?.depth).toBe(2)
})

test('a change is new until it was open once', function forgetsSeenChanges() {
  const changes = [
    makeChange('3', 'Tom', true),
    makeChange('2', 'Maya', true),
    makeChange('1', 'Inès'),
  ]

  expect(listNewChanges(changes, [])).toHaveLength(2)
  expect(listNewChanges(changes, ['2'])).toEqual([changes.at(0)])
})
