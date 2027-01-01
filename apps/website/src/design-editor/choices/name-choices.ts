export function nameChoices<Id extends string>(
  ids: readonly Id[],
  names: Record<Id, string>,
) {
  return ids.map(function nameChoice(id) {
    return { id, name: names[id] }
  })
}
