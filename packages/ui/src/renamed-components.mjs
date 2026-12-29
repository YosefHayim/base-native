// The command names the new one, and the website leads the old address to it.
export const RENAMED_COMPONENTS = [
  { oldName: 'sonner', newName: 'toast' },
  { oldName: 'bottom-sheet', newName: 'sheet' },
  { oldName: 'drawer', newName: 'sheet' },
  { oldName: 'sortable-table', newName: 'data-table' },
  { oldName: 'card-header', newName: 'profile-header' },
  { oldName: 'badge-group', newName: 'badge-link' },
]

// The names a component has today. Two old names can lead to the same one.
export function readNewNames(names) {
  const newNames = names.map(function readNewName(name) {
    const renamed = RENAMED_COMPONENTS.find(function isOldName({ oldName }) {
      return oldName == name
    })

    return renamed?.newName ?? name
  })

  return [...new Set(newNames)]
}
