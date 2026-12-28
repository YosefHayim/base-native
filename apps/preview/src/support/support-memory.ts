const ASKED_AT = 'touchmade-support-asked-at'

// Every question for support reads and writes this one note, so nobody is asked
// twice, wherever on the website the question stands.
export const supportMemory = {
  // A browser that keeps no notes can't remember, so there nobody is asked.
  wasAsked(): boolean {
    try {
      return window.localStorage.getItem(ASKED_AT) != null
    } catch (error) {
      console.warn('This browser keeps no notes.', error)

      return true
    }
  },

  keepAsking(askedAt: number) {
    try {
      window.localStorage.setItem(ASKED_AT, `${askedAt}`)
    } catch (error) {
      console.warn('This browser keeps no notes.', error)
    }
  },
}
