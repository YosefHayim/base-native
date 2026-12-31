import { parseArgs } from 'node:util'

/**
 * @typedef {object} KnownOptions
 * @property {string} [cwd]
 * @property {string} [path]
 * @property {string} [kit]
 * @property {string} [limit]
 * @property {string} [offset]
 * @property {string} [query]
 * @property {boolean} [silent]
 * @property {boolean} [no-install]
 * @property {boolean} [force]
 * @property {boolean} [yes]
 * @property {boolean} [all]
 * @property {boolean} [diff]
 * @property {boolean} [dry-run]
 * @property {boolean} [overwrite]
 * @property {boolean} [view]
 * @property {boolean} [json]
 */

/**
 * The options that were typed, by their long name.
 *
 * @typedef {KnownOptions & { [optionName: string]: string | boolean | undefined }} CommandOptions
 */

/**
 * @typedef {{ names: string[], options: CommandOptions, problem?: undefined }
 *   | { names?: undefined, options?: undefined, problem: string }} TypedCommand
 */

/** @satisfies {import('node:util').ParseArgsOptionsConfig} */
const FOR_EVERY_COMMAND = {
  cwd: { type: 'string', short: 'c' },
  silent: { type: 'boolean', short: 's' },
}

// The names and the short letters are the ones of shadcn, where it has them.
/** @satisfies {{ [command: string]: import('node:util').ParseArgsOptionsConfig }} */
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
}

/**
 * @typedef {keyof typeof OPTIONS_OF_COMMANDS} CommandName
 */

/**
 * @param {string | undefined} typedCommand
 * @returns {typedCommand is CommandName}
 */
export function isCommandName(typedCommand) {
  return (
    typedCommand != null && Object.hasOwn(OPTIONS_OF_COMMANDS, typedCommand)
  )
}

// Reads the words after a command: { names, options }, or { problem }.
/**
 * @param {CommandName} command
 * @param {string[]} words
 * @returns {TypedCommand}
 */
export function readCommandOptions(command, words) {
  /** @type {import('node:util').ParseArgsOptionsConfig} */
  const knownOptions = OPTIONS_OF_COMMANDS[command]
  const { tokens } = parseArgs({
    args: words,
    options: knownOptions,
    allowPositionals: true,
    strict: false,
    tokens: true,
  })

  const names = []
  /** @type {CommandOptions} */
  const options = {}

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
