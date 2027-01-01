const VISITOR_NOTE = 'touchmade-visitor'

// For a browser that keeps no notes: the number then ends with this page.
let numberOfThisPage: string | null = null

// The only thing that the statistics keep in a browser: a random number. It is
// no cookie, because a browser sends every cookie along with each page.
export const visitorNumber = {
  readOrMake(): string {
    const number = readNote() ?? numberOfThisPage ?? crypto.randomUUID()

    numberOfThisPage = number
    writeNote(number)

    return number
  },

  forget() {
    numberOfThisPage = null

    try {
      window.localStorage.removeItem(VISITOR_NOTE)
    } catch (error) {
      console.warn('This browser keeps no notes.', error)
    }
  },
}

function readNote(): string | null {
  try {
    return window.localStorage.getItem(VISITOR_NOTE)
  } catch {
    return null
  }
}

function writeNote(number: string) {
  try {
    window.localStorage.setItem(VISITOR_NOTE, number)
  } catch (error) {
    console.warn('This browser keeps no notes.', error)
  }
}
