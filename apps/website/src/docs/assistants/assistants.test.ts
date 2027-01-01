import { describe, expect, test } from 'vitest'

import { assistants, findAssistants, writeAddress } from './assistants'

const question = 'Read https://touchmade.dev/components/button.md & help'

function readNames(typedText: string, lastName: string | null = null) {
  return findAssistants(typedText, lastName).map(function readName({ name }) {
    return name
  })
}

function findByName(name: string) {
  const assistant = assistants.find(function hasName(known) {
    return known.name == name
  })

  if (assistant == null) {
    throw new Error(`${name} is not in the list`)
  }

  return assistant
}

describe('the list of assistants', function describeAssistants() {
  test('a part of the name finds an assistant, in any case', function findsPart() {
    expect(readNames('GEM')).toEqual(['Gemini'])
    expect(readNames(' seek ')).toEqual(['DeepSeek'])
  })

  test('the company behind it finds an assistant too', function findsCompany() {
    expect(readNames('openai')).toEqual(['ChatGPT'])
    expect(readNames('microsoft')).toEqual(['Copilot', 'VS Code'])
  })

  test('an unknown name finds nothing', function findsNothing() {
    expect(readNames('siri')).toEqual([])
  })

  test('the last used one stands first, and nobody gets lost', function putsLastFirst() {
    const names = readNames('', 'Kimi')

    expect(names[0]).toBe('Kimi')
    expect(names[1]).toBe('Claude')
    expect(new Set(names).size).toBe(assistants.length)
  })

  test('a last used one that does not match the search stays away', function keepsSearch() {
    expect(readNames('gem', 'Kimi')).toEqual(['Gemini'])
  })

  test('an address carries the whole question', function carriesQuestion() {
    const address = new URL(writeAddress(findByName('Grok'), question))

    expect(address.searchParams.get('q')).toBe(question)
  })

  test('an address that would drop the question stays plain', function staysPlain() {
    expect(writeAddress(findByName('Gemini'), question)).toBe(
      'https://gemini.google.com/app',
    )
  })
})
