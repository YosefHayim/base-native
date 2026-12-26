import { describe, expect, test, vi } from 'vitest'

import { pressButton } from '../press-button'
import {
  MarketingTeamSections,
  readTeamLayout,
} from './marketing-team-sections'

function tellsTheAppWhenTheMainButtonIsPressed() {
  const onPrimaryPress = vi.fn()
  const copy = {
    eyebrow: 'Team',
    title: 'Who builds it',
    supporting: 'A small team.',
    primaryAction: 'See open roles',
    secondaryAction: 'Say hello',
    profileAction: 'View profile',
    heroImageAddress: null,
    heroImageLabel: 'The team',
    heroInitials: 'NS',
    members: [],
  }
  const section = MarketingTeamSections({
    copy,
    onPrimaryPress,
    variant: 'simple01',
  })

  pressButton(section, 'See open roles')

  expect(onPrimaryPress).toHaveBeenCalledOnce()
}

test(
  'tells the app when the main button is pressed',
  tellsTheAppWhenTheMainButtonIsPressed,
)

function readsTheSimpleLayouts() {
  expect(readTeamLayout('simple01')).toEqual({ family: 'simple', columns: 3 })
  expect(readTeamLayout('simple02')).toEqual({ family: 'simple', columns: 2 })
  expect(readTeamLayout('simple03')).toEqual({ family: 'simple', columns: 1 })
  expect(readTeamLayout('simple04')).toEqual({ family: 'simple', columns: 2 })
}

function readsTheImageCardLayouts() {
  expect(readTeamLayout('imageCard01')).toEqual({
    family: 'imageCard',
    columns: 3,
  })
  expect(readTeamLayout('imageCard02')).toEqual({
    family: 'imageCard',
    columns: 2,
  })
  expect(readTeamLayout('imageCard03')).toEqual({
    family: 'imageCard',
    columns: 2,
  })
  expect(readTeamLayout('imageCard04')).toEqual({
    family: 'imageCard',
    columns: 4,
  })
}

function readsTheGlassLayouts() {
  expect(readTeamLayout('glass01')).toEqual({ family: 'glass', columns: 1 })
  expect(readTeamLayout('glass02')).toEqual({ family: 'glass', columns: 3 })
  expect(readTeamLayout('glass03')).toEqual({ family: 'glass', columns: 2 })
  expect(readTeamLayout('glass04')).toEqual({ family: 'glass', columns: 2 })
}

function readsTheCollageLayouts() {
  expect(readTeamLayout('collage01')).toEqual({ family: 'collage', columns: 2 })
  expect(readTeamLayout('collage02')).toEqual({ family: 'collage', columns: 4 })
}

function describeReadTeamLayout() {
  test('reads the four simple directory layouts', readsTheSimpleLayouts)
  test('reads the four image card layouts', readsTheImageCardLayouts)
  test('reads the four glass-style image layouts', readsTheGlassLayouts)
  test('reads the two image collage layouts', readsTheCollageLayouts)
}

describe('readTeamLayout', describeReadTeamLayout)
