import { describe, expect, test } from 'vitest'

import { writeAssistantFacts } from '../../build-steps/assistant-facts.mjs'
import { listAddCommands } from '../../build-steps/component-facts.mjs'
import { componentDocsGroups, componentLinks } from '../docs/shell/docs-groups'

const facts = writeAssistantFacts(componentDocsGroups)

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

  test('is how to install and change them, but nothing about money, rights or privacy', () => {
    const addresses = facts.pages.map(function readAddress(page) {
      return page.address
    })

    expect(addresses).toEqual(['/getting-started', '/your-code'])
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
