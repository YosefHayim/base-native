export interface ApiRow {
  name: string
  kind: string
  // Whether the code of the component refuses to go without it.
  isRequired: boolean
  // What the component does without it, as people read it: "md" or "24".
  defaultValue?: string | undefined
  // Only for people. Nothing reads these sentences.
  notes: string
}

export interface ApiPart {
  partName: string
  rows: ApiRow[]
}

// A control made of several parts names its rows "Calendar mode": part, then prop.
export function groupApiRows(
  controlName: string,
  rows: readonly ApiRow[],
): ApiPart[] {
  const parts = new Map<string, ApiRow[]>()

  for (const row of rows) {
    const words = row.name.split(' ')
    const propName = words.at(-1) ?? row.name
    const partWords = words.slice(0, -1)
    const partName = partWords.join(' ') || controlName
    const partRows = parts.get(partName) ?? []

    parts.set(partName, [...partRows, { ...row, name: propName }])
  }

  const allParts = [...parts].map(function createPart([partName, partRows]) {
    return { partName, rows: partRows }
  })

  const mainPartName = controlName.split(' ').join('').toLowerCase()

  function isMainPart(part: ApiPart) {
    return part.partName.toLowerCase() == mainPartName
  }

  function isHelperPart(part: ApiPart) {
    return isMainPart(part) == false
  }

  return [...allParts.filter(isMainPart), ...allParts.filter(isHelperPart)]
}
