// A copy of a heavy screen needs a moment. One that never tells its place must
// not keep the reader waiting, so then the theme simply changes.
const LONGEST_WAIT_MILLISECONDS = 1000

interface WaitForCopies {
  areInPlace: Promise<boolean>
  stop: (areInPlace: boolean) => void
}

export function waitForCopies(): WaitForCopies {
  let answer: (areInPlace: boolean) => void = function answerNobody() {}

  const areInPlace = new Promise<boolean>(function rememberAnswer(resolve) {
    answer = resolve
  })

  const lastMoment = setTimeout(function giveUp() {
    answer(false)
  }, LONGEST_WAIT_MILLISECONDS)

  return {
    areInPlace,

    stop(areCopiesInPlace) {
      clearTimeout(lastMoment)
      answer(areCopiesInPlace)
    },
  }
}
