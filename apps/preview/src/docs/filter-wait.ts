const FILTER_WAIT = 500

// The typed letters show at once. The list waits until nobody has typed for
// half a second, so it doesn't jump with every letter.
export function createFilterWait(filterList: (text: string) => void) {
  let timer: ReturnType<typeof setTimeout> | undefined

  function filterNow(text: string) {
    clearTimeout(timer)
    filterList(text)
  }

  return {
    type: function type(text: string) {
      clearTimeout(timer)

      if (text.trim() == '') {
        filterNow('')

        return
      }

      timer = setTimeout(function filterAfterWait() {
        filterList(text)
      }, FILTER_WAIT)
    },
    filterNow,
    stop: function stop() {
      clearTimeout(timer)
    },
  }
}
