// A phone tells a view only about touches on the view itself. There the calm
// time takes back what stands open.
export function watchElsewhere(_part: unknown, _leave: () => void): () => void {
  return function stopWatching() {}
}
