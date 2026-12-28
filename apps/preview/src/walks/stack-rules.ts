interface StackEntry {
  id: number
  // The screen that makes room once this one has arrived.
  replacesId?: number | undefined
}

export interface StackState<Entry extends StackEntry> {
  // The first screen first, the one that people see last.
  open: readonly Entry[]
  // Already closed, but still on their way out.
  leaving: readonly Entry[]
}

// Every rule asks which screen was pressed. A screen that another one already
// covers can't open or close anything, so a double press counts once.
export const stackRules = {
  openOver<Entry extends StackEntry>(
    stack: StackState<Entry>,
    pressedId: number,
    nextEntry: Entry,
  ): StackState<Entry> {
    if (stack.open.at(-1)?.id != pressedId) {
      return stack
    }

    return { ...stack, open: [...stack.open, nextEntry] }
  },

  close<Entry extends StackEntry>(
    stack: StackState<Entry>,
    pressedId: number,
  ): StackState<Entry> {
    const topEntry = stack.open.at(-1)

    if (topEntry?.id != pressedId || stack.open.length == 1) {
      return stack
    }

    return {
      open: stack.open.slice(0, -1),
      leaving: [...stack.leaving, topEntry],
    }
  },

  finishArriving<Entry extends StackEntry>(
    stack: StackState<Entry>,
    arrivedId: number,
  ): StackState<Entry> {
    const arrivedEntry = stack.open.find(function isIt({ id }) {
      return id == arrivedId
    })

    if (arrivedEntry?.replacesId == null) {
      return stack
    }

    const entriesWithoutReplaced = stack.open.filter(function stays({ id }) {
      return id != arrivedEntry.replacesId
    })

    return { ...stack, open: entriesWithoutReplaced }
  },

  finishLeaving<Entry extends StackEntry>(
    stack: StackState<Entry>,
    goneId: number,
  ): StackState<Entry> {
    const entriesStillLeaving = stack.leaving.filter(function isStillThere({
      id,
    }) {
      return id != goneId
    })

    return { ...stack, leaving: entriesStillLeaving }
  },
}
