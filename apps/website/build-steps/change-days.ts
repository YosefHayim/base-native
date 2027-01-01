export const COMMIT_MARK = 'commit '

// The day each file last changed, by the path it has today. The history starts
// with the newest commit, and names renamed files as "R095 old path, new path".
export function readChangeDays(history: string) {
  const changeDays = new Map<string, string>()
  const pathsToday = new Map<string, string>()
  let day = ''

  for (const line of history.split('\n')) {
    if (line.startsWith(COMMIT_MARK)) {
      day = line.replace(COMMIT_MARK, '')
      continue
    }

    const [kindOfChange, path, newPath] = line.split('\t')

    if (kindOfChange == null || path == null) {
      continue
    }

    // A file that only moved says nothing new, so it keeps its older day.
    if (kindOfChange.startsWith('R')) {
      if (newPath != null) {
        pathsToday.set(path, pathsToday.get(newPath) ?? newPath)
      }

      continue
    }

    const pathToday = pathsToday.get(path) ?? path

    // The first day of a file in this history is its last change.
    if (changeDays.has(pathToday) == false) {
      changeDays.set(pathToday, day)
    }
  }

  return changeDays
}
