import { describe, expect, test } from 'vitest'

import { keepAppBarCommands } from './app-bar'

interface NamedCommand {
  name: string
}

function returnsTheCommandsWhenFewerThanFour() {
  const commands: readonly NamedCommand[] = [
    { name: 'search' },
    { name: 'add' },
  ]

  const keptCommands = keepAppBarCommands(commands)

  expect(keptCommands).toEqual(commands)
}

function returnsAllFourWhenTheBarIsFull() {
  const commands: readonly NamedCommand[] = [
    { name: 'search' },
    { name: 'add' },
    { name: 'menu' },
    { name: 'more' },
  ]

  const keptCommands = keepAppBarCommands(commands)

  expect(keptCommands).toEqual(commands)
}

function returnsTheFirstFourWhenAFifthArrives() {
  const commands: readonly NamedCommand[] = [
    { name: 'search' },
    { name: 'add' },
    { name: 'menu' },
    { name: 'more' },
    { name: 'about' },
  ]

  const keptCommands = keepAppBarCommands(commands)
  const keptNames = keptCommands.map(pickCommandName)

  expect(keptNames).toEqual(['search', 'add', 'menu', 'more'])
}

function returnsNoneWhenNoCommandsArrive() {
  const commands: readonly NamedCommand[] = []

  const keptCommands = keepAppBarCommands(commands)

  expect(keptCommands).toEqual([])
}

function pickCommandName(command: NamedCommand) {
  return command.name
}

function describeKeepAppBarCommands() {
  test(
    'returns the commands when fewer than four arrive',
    returnsTheCommandsWhenFewerThanFour,
  )
  test('returns all four when the bar is full', returnsAllFourWhenTheBarIsFull)
  test(
    'returns the first four when a fifth arrives',
    returnsTheFirstFourWhenAFifthArrives,
  )
  test(
    'returns none when no commands arrive',
    returnsNoneWhenNoCommandsArrive,
  )
}

describe('keepAppBarCommands', describeKeepAppBarCommands)
