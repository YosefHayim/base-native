import { wasAskedLately } from './support-rules'

const ASKED_AT = 'touchmade-support-asked-at'

// Every question for support reads and writes this one note, so nobody is asked
// twice, wherever on the website the question stands.
export const supportMemory = {
  // A browser that keeps no notes can't remember, so there nobody is asked.
  isResting(now: number): boolean {
    try {
      const askedAt = window.localStorage.getItem(ASKED_AT)

      if (askedAt == null) {
        return false
      }

      return wasAskedLately(Number(askedAt), now)
    } catch (error) {
      console.warn('This browser keeps no notes.', error)

      return true
    }
  },

  // Says whether the note was kept. A full storage can refuse it.
  keepAsking(askedAt: number): boolean {
    try {
      window.localStorage.setItem(ASKED_AT, `${askedAt}`)

      return true
    } catch (error) {
      console.warn('This browser keeps no notes.', error)

      return false
    }
  },
}
