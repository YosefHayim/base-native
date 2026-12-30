import { parseArgs } from 'node:util'

const FOR_EVERY_COMMAND = {
  cwd: { type: 'string', short: 'c' },
  silent: { type: 'boolean', short: 's' },
}

// The names and the short letters are the ones of shadcn, where it has them.
// --replace is what --overwrite was called in version 3.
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
    beside: { type: 'boolean' },
    diff: { type: 'boolean' },
    'dry-run': { type: 'boolean' },
    kit: { type: 'string' },
    'no-install': { type: 'boolean' },
    overwrite: { type: 'boolean', short: 'o' },
    path: { type: 'string', short: 'p' },
    replace: { type: 'boolean' },
    view: { type: 'boolean' },
    yes: { type: 'boolean', short: 'y' },
  },
  create: {
    ...FOR_EVERY_COMMAND,
    kit: { type: 'string' },
    'no-install': { type: 'boolean' },
  },
  move: FOR_EVERY_COMMAND,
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

// Reads the words after a command: { names, options }, or { problem }.
export function readCommandOptions(command, words) {
  const knownOptions = OPTIONS_OF_COMMANDS[command]
  const { tokens } = parseArgs({
    args: words,
    options: knownOptions,
    allowPositionals: true,
    strict: false,
    tokens: true,
  })

  const names = []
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
