import { useEffect } from 'react'

import { statistics } from './statistics'

const STILL_TYPING_MILLISECONDS = 1500

// Counts that a search found nothing, once somebody stopped typing. The words
// themselves stay in the browser.
export function useEmptySearchCount(isNothingFound: boolean) {
  useEffect(
    function countEmptySearch() {
      if (isNothingFound == false) {
        return
      }

      const waiting = setTimeout(function countIt() {
        statistics.count('search_found_nothing')
      }, STILL_TYPING_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [isNothingFound],
  )
}
