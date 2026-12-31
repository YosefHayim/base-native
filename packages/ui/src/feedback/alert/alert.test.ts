import { describe, expect, test } from 'vitest'
import { design } from '../../design/design/design'
import { pickAlertColors } from './alert'

describe('the words of an alert', function describeAlertWords() {
  test('warn in red, and only in a warning', function run() {
    const warning = pickAlertColors('destructive', design)
    const news = pickAlertColors('default', design)

    expect(warning.titleColor).toBe(design.destructiveInk)
    expect(warning.descriptionColor).toBe(design.destructiveInk)
    expect(news.titleColor).not.toBe(design.destructiveInk)
    expect(news.descriptionColor).not.toBe(design.destructiveInk)
  })
})
