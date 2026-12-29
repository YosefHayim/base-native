import { describe, expect, test } from 'vitest'

import { writeAssistantFacts } from '../../built-site/assistant-facts.mjs'
import { listAddCommands } from '../../built-site/component-facts.mjs'
import { componentDocsGroups, componentLinks } from '../docs/docs-groups'
import { legalFacts } from '../legal/facts'
import { screenCount } from '../pricing/booking-app/screens'

const facts = writeAssistantFacts({
  componentGroups: componentDocsGroups,
  screenCount,
})

function readPage(address) {
  const page = facts.pages.find(function hasAddress(knownPage) {
    return knownPage.address == address
  })

  return page.lines.join('\n')
}

describe('what the assistant may talk about', () => {
  test('is every component of the website, and no other', () => {
    const publishedAddresses = facts.components.map(function writeAddress({
      name,
    }) {
      return `/components/${name}`
    })
    const websiteAddresses = componentLinks.map(function readAddress(link) {
      return link.href
    })

    expect(publishedAddresses).toEqual(websiteAddresses)
  })

  test('gives every component a description and the command of its page', () => {
    const commandsOnPages = listAddCommands()

    for (const component of facts.components) {
      expect(component.description, component.name).toBeTruthy()
      expect(commandsOnPages).toContain(component.installCommand)
    }
  })

  test('holds the two prices of Booking and says that nobody can buy it yet', () => {
    const pricing = readPage('/pricing')

    expect(pricing).toContain(legalFacts.firstPrice)
    expect(pricing).toContain(legalFacts.laterPrice)
    expect(readPage('/license')).toContain('isn’t for sale yet')
  })

  test('says what is allowed with the free components only', () => {
    expect(readPage('/license')).toContain(
      'Put the code in a public repository: allowed with the free components, not allowed with Booking',
    )
  })

  test('has no empty place in a sentence', () => {
    const allLines = facts.pages.flatMap(function readLines(page) {
      return page.lines
    })

    for (const line of allLines) {
      expect(line).not.toContain('undefined')
      expect(line).not.toContain('{')
    }
  })
})
