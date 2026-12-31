// Which commands are shown, and which one stands marked.
export interface NotedCommand {
  commandId: string
  commandLabel: string
  isDisabled: boolean
  isChosen: boolean
}

export function commandLabelContainsQuery(
  commandLabel: string,
  query: string,
): boolean {
  if (query == '') {
    return true
  }

  const foldedLabel = commandLabel.toLowerCase()
  const foldedQuery = query.toLowerCase()

  return foldedLabel.includes(foldedQuery)
}

function findNotedCommand(
  notedCommands: readonly NotedCommand[],
  commandId: string,
): NotedCommand | null {
  function sameCommand(existing: NotedCommand) {
    return existing.commandId == commandId
  }

  const found = notedCommands.find(sameCommand)

  if (found == null) {
    return null
  }

  return found
}

export function dropNotedCommand(
  notedCommands: readonly NotedCommand[],
  commandId: string,
): readonly NotedCommand[] {
  function keepOther(existing: NotedCommand) {
    return existing.commandId != commandId
  }

  const kept = notedCommands.filter(keepOther)

  if (kept.length == notedCommands.length) {
    return notedCommands
  }

  return kept
}

function swapNotedCommand(
  notedCommands: readonly NotedCommand[],
  noted: NotedCommand,
): NotedCommand[] {
  function swapOne(existing: NotedCommand) {
    if (existing.commandId == noted.commandId) {
      return noted
    }

    return existing
  }

  return notedCommands.map(swapOne)
}

export function replaceNotedCommand(
  notedCommands: readonly NotedCommand[],
  noted: NotedCommand,
): readonly NotedCommand[] {
  const previous = findNotedCommand(notedCommands, noted.commandId)

  if (previous == null) {
    return [...notedCommands, noted]
  }

  if (previous.commandLabel != noted.commandLabel) {
    return swapNotedCommand(notedCommands, noted)
  }

  const isSameDisabled = previous.isDisabled == noted.isDisabled

  const isSameChosen = previous.isChosen == noted.isChosen

  if (isSameDisabled && isSameChosen) {
    return notedCommands
  }

  return swapNotedCommand(notedCommands, noted)
}

function hasKeptCommand(
  notedCommands: readonly NotedCommand[],
  query: string,
): boolean {
  function keepNoted(noted: NotedCommand) {
    return commandLabelContainsQuery(noted.commandLabel, query)
  }

  const kept = notedCommands.filter(keepNoted)

  if (kept.length == 0) {
    return false
  }

  return true
}

function isHighlightCandidate(noted: NotedCommand, query: string): boolean {
  if (commandLabelContainsQuery(noted.commandLabel, query) == false) {
    return false
  }

  if (noted.isDisabled) {
    return false
  }

  return true
}

export function readHighlightedCommandId(
  notedCommands: readonly NotedCommand[],
  query: string,
): string | null {
  function keepCandidate(noted: NotedCommand) {
    return isHighlightCandidate(noted, query)
  }

  function isChosenCandidate(noted: NotedCommand) {
    return noted.isChosen
  }

  const candidates = notedCommands.filter(keepCandidate)
  const chosenCandidate = candidates.find(isChosenCandidate)

  if (chosenCandidate != null) {
    return chosenCandidate.commandId
  }

  const firstCandidate = candidates[0]

  if (firstCandidate == null) {
    return null
  }

  return firstCandidate.commandId
}

export function shouldShowCommandEmpty(
  notedCommands: readonly NotedCommand[],
  query: string,
): boolean {
  if (query == '') {
    return false
  }

  if (hasKeptCommand(notedCommands, query)) {
    return false
  }

  return true
}
