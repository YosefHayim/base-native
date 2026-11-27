import { describe, expect, test } from 'vitest'

import { readContactLayout } from './marketing-contact-pages'

function centersTheSimpleForm() {
  const layout = readContactLayout('simpleForm')

  expect(layout).toEqual({
    arrangement: 'form',
    isCentered: true,
    isSplit: false,
  })
}

function centersTheSimpleLinks() {
  const layout = readContactLayout('simpleLinks')

  expect(layout).toEqual({
    arrangement: 'links',
    isCentered: true,
    isSplit: false,
  })
}

function splitsTheFormWithMap() {
  const layout = readContactLayout('formWithMap')

  expect(layout).toEqual({
    arrangement: 'formMap',
    isCentered: false,
    isSplit: true,
  })
}

function splitsTheFormWithImage() {
  const layout = readContactLayout('formWithImage')

  expect(layout).toEqual({
    arrangement: 'formImage',
    isCentered: false,
    isSplit: true,
  })
}

function stacksTheMapAndIconPages() {
  const map = readContactLayout('map')
  const simpleIcons = readContactLayout('simpleIcons')
  const iconsWithForm = readContactLayout('iconsWithForm')
  const iconCards = readContactLayout('iconCards')

  expect(map.arrangement).toBe('map')
  expect(simpleIcons.arrangement).toBe('icons')
  expect(iconsWithForm.arrangement).toBe('iconsForm')
  expect(iconCards.arrangement).toBe('cards')
  expect(map.isSplit).toBe(false)
  expect(simpleIcons.isSplit).toBe(false)
  expect(iconsWithForm.isSplit).toBe(false)
  expect(iconCards.isSplit).toBe(false)
}

function splitsTheIconsWithImagePage() {
  const layout = readContactLayout('iconsWithImage')

  expect(layout).toEqual({
    arrangement: 'iconsImage',
    isCentered: false,
    isSplit: true,
  })
}

function keepsTheTabbedMapPageStacked() {
  const layout = readContactLayout('featureTabsWithMap')

  expect(layout).toEqual({
    arrangement: 'tabsMap',
    isCentered: false,
    isSplit: false,
  })
}

function describeReadContactLayout() {
  test('centers the simple form', centersTheSimpleForm)
  test('centers the simple links', centersTheSimpleLinks)
  test('splits the form with map', splitsTheFormWithMap)
  test('splits the form with image', splitsTheFormWithImage)
  test('stacks the map and icon pages', stacksTheMapAndIconPages)
  test('splits the icons with image page', splitsTheIconsWithImagePage)
  test('keeps the tabbed map page stacked', keepsTheTabbedMapPageStacked)
}

describe('readContactLayout', describeReadContactLayout)
