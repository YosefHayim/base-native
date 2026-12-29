// What Android's screen reader does with a part. True always hides it, together
// with everything inside. The iPhone and the web have settings of their own.
export function pickImportance(isHidden: boolean) {
  if (isHidden) {
    return 'no-hide-descendants'
  }

  return 'auto'
}
