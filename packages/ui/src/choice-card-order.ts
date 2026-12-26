interface OrderedChoice {
  id: string
  disabled?: boolean
}

interface Step {
  choices: readonly OrderedChoice[]
  fromId: string
  // 1 goes on, -1 goes back.
  direction: 1 | -1
}

// The choice an arrow key leads to: round the end, never onto a disabled one.
export function readNeighborId({ choices, fromId, direction }: Step) {
  const openIds = choices
    .filter(function isOpen(choice) {
      return !choice.disabled || choice.id == fromId
    })
    .map(function readId(choice) {
      return choice.id
    })

  const fromPlace = openIds.indexOf(fromId)
  const nextPlace = (fromPlace + direction + openIds.length) % openIds.length

  return openIds[nextPlace]
}

interface Toggle {
  choices: readonly OrderedChoice[]
  chosenIds: readonly string[]
  pressedId: string
}

// The chosen ids after a press, always in the order the cards stand in.
export function toggleChoice({ choices, chosenIds, pressedId }: Toggle) {
  const wasChosen = chosenIds.includes(pressedId)

  return choices
    .filter(function staysChosen(choice) {
      if (choice.id == pressedId) {
        return !wasChosen
      }

      return chosenIds.includes(choice.id)
    })
    .map(function readId(choice) {
      return choice.id
    })
}
