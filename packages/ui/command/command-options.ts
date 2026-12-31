import type { ParseArgsOptionsConfig } from 'node:util'
import { parseArgs } from 'node:util'

// The options that were typed, by their long name.
export interface CommandOptions {
  cwd?: string
  path?: string
  kit?: string
  limit?: string
  offset?: string
  query?: string
  silent?: boolean
  'no-install'?: boolean
  force?: boolean
  yes?: boolean
  all?: boolean
  diff?: boolean
  'dry-run'?: boolean
  overwrite?: boolean
  view?: boolean
  json?: boolean
  [optionName: string]: string | boolean | undefined
}

type TypedCommand =
  | { names: string[]; options: CommandOptions; problem?: undefined }
  | { names?: undefined; options?: undefined; problem: string }

const FOR_EVERY_COMMAND = {
  cwd: { type: 'string', short: 'c' },
  silent: { type: 'boolean', short: 's' },
} satisfies ParseArgsOptionsConfig

// The names and the short letters are the ones of shadcn, where it has them.
export const OPTIONS_OF_COMMANDS = {
  init: {
    ...FOR_EVERY_COMMAND,
    path: { type: 'string', short: 'p' },
    'no-install': { type: 'boolean' },
    force: { type: 'boolean', short: 'f' },
    yes: { type: 'boolean', short: 'y' },
  },
  add: {
    ...FOR_EVERY_COMMAND,
    all: { type: 'boolean', short: 'a' },
    diff: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
    kit: { type: 'string' },
    'no-install': { type: 'boolean' },
    overwrite: { type: 'boolean', short: 'o' },
    path: { type: 'string', short: 'p' },
    view: { type: 'boolean' },
    yes: { type: 'boolean', short: 'y' },
  },
  create: {
    ...FOR_EVERY_COMMAND,
    kit: { type: 'string' },
    'no-install': { type: 'boolean' },
  },
  search: {
    ...FOR_EVERY_COMMAND,
    json: { type: 'boolean' },
    limit: { type: 'string', short: 'l' },
    offset: { type: 'string', short: 'o' },
    query: { type: 'string', short: 'q' },
  },
  view: FOR_EVERY_COMMAND,
  docs: { ...FOR_EVERY_COMMAND, json: { type: 'boolean' } },
  info: { ...FOR_EVERY_COMMAND, json: { type: 'boolean' } },
} satisfies { [command: string]: ParseArgsOptionsConfig }

export type CommandName = keyof typeof OPTIONS_OF_COMMANDS

export function isCommandName(
  typedCommand: string | undefined,
): typedCommand is CommandName {
  return (
    typedCommand != null && Object.hasOwn(OPTIONS_OF_COMMANDS, typedCommand)
  )
}

// Reads the words after a command: { names, options }, or { problem }.
export function readCommandOptions(
  command: CommandName,
  words: string[],
): TypedCommand {
  const knownOptions: ParseArgsOptionsConfig = OPTIONS_OF_COMMANDS[command]
  const { tokens } = parseArgs({
    args: words,
    options: knownOptions,
    allowPositionals: true,
    strict: false,
    tokens: true,
  })

  const names: string[] = []
  const options: CommandOptions = {}

  for (const token of tokens) {
    if (token.kind == 'positional') {
      names.push(token.value)
    }

    if (token.kind != 'option') {
      continue
    }

    const knownOption = knownOptions[token.name]

    if (knownOption == null) {
      return { problem: `unknown option "${token.rawName}"` }
    }

    if (knownOption.type == 'boolean') {
      options[token.name] = true

      // --diff=buttons/button.tsx names a file, like --diff buttons/button.tsx.
      if (token.value != null) {
        names.push(token.value)
      }

      continue
    }

    if (token.value == null || token.value == '') {
      return { problem: `"${token.rawName}" needs something after it` }
    }

    options[token.name] = token.value
  }

  return { names: names.filter(Boolean), options }
}
