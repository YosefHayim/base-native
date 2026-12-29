import { describe, expect, test } from 'vitest'
import type { DocsLink } from '@/docs/shell/docs-groups'
import { pickComponentNeighbors } from './component-neighbors'

const accordion: DocsLink = {
  href: '/components/accordion',
  label: 'Accordion',
}

const alert: DocsLink = {
  href: '/components/alert',
  label: 'Alert',
}

const colorPicker: DocsLink = {
  href: '/components/color-picker',
  label: 'Color picker',
}

const links = [accordion, alert, colorPicker]

function hidesBothWhenThePathIsNotAComponent() {
  const pair = pickComponentNeighbors(links, '/')

  expect(pair.previous).toBeNull()
  expect(pair.next).toBeNull()
}

function hidesPreviousOnTheFirstComponent() {
  const pair = pickComponentNeighbors(links, accordion.href)

  expect(pair.previous).toBeNull()
  expect(pair.next).toEqual(alert)
}

function hidesNextOnTheLastComponent() {
  const pair = pickComponentNeighbors(links, colorPicker.href)

  expect(pair.previous).toEqual(alert)
  expect(pair.next).toBeNull()
}

function showsBothNeighborsInTheMiddle() {
  const pair = pickComponentNeighbors(links, alert.href)

  expect(pair.previous).toEqual(accordion)
  expect(pair.next).toEqual(colorPicker)
}

function describePickComponentNeighbors() {
  test(
    'hides both when the path is not a component',
    hidesBothWhenThePathIsNotAComponent,
  )
  test(
    'hides previous on the first component',
    hidesPreviousOnTheFirstComponent,
  )
  test('hides next on the last component', hidesNextOnTheLastComponent)
  test('shows both neighbors in the middle', showsBothNeighborsInTheMiddle)
}

describe('pickComponentNeighbors', describePickComponentNeighbors)
