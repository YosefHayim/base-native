export interface CascadeOption {
  id: string
  label: string
  description?: string
  children?: CascadeOption[]
  // Says the choices under this one arrive later, from `onLoadChildren`.
  hasChildren?: boolean
}

export type LoadedChildren = Record<string, CascadeOption[]>

export interface CascadeTree {
  options: CascadeOption[]
  loaded: LoadedChildren
}

const FIRST_ACCENT_MARK = 0x0300
const LAST_ACCENT_MARK = 0x036f

export function listChildren(option: CascadeOption, loaded: LoadedChildren) {
  if (option.children != null) {
    return option.children
  }

  return loaded[option.id]
}

export function opensNextStep(option: CascadeOption) {
  if (option.hasChildren) {
    return true
  }

  return option.children != null && option.children.length > 0
}

// Follows the ids from the top and stops at the first one that is not there.
export function findPath(tree: CascadeTree, ids: string[]) {
  const path: CascadeOption[] = []
  let choices: CascadeOption[] | undefined = tree.options

  for (const id of ids) {
    const chosen: CascadeOption | undefined = choices?.find(
      function hasId(option) {
        return option.id == id
      },
    )

    if (chosen == null) {
      break
    }

    path.push(chosen)
    choices = listChildren(chosen, tree.loaded)
  }

  return path
}

// The deepest step there is something to choose on, counted from 0.
export function findOpenStep(path: CascadeOption[]) {
  const last = path.at(-1)

  if (last == null) {
    return 0
  }

  if (opensNextStep(last)) {
    return path.length
  }

  return path.length - 1
}

export function searchTree(tree: CascadeTree, query: string) {
  const wanted = simplify(query.trim())
  const found: CascadeOption[][] = []

  if (wanted == '') {
    return found
  }

  function visit(choices: CascadeOption[], above: CascadeOption[]) {
    for (const option of choices) {
      const path = [...above, option]

      if (simplify(option.label).includes(wanted)) {
        found.push(path)
      }

      const children = listChildren(option, tree.loaded)

      if (children != null) {
        visit(children, path)
      }
    }
  }

  visit(tree.options, [])

  return found
}

// So that "evora" finds "Évora".
function simplify(words: string) {
  const letters = Array.from(words.normalize('NFD'))

  const plainLetters = letters.filter(function isNotAccentMark(letter) {
    const code = letter.charCodeAt(0)

    return code < FIRST_ACCENT_MARK || code > LAST_ACCENT_MARK
  })

  return plainLetters.join('').toLowerCase()
}
