const theRealDate = Date

// "Now" for the page of a story. A date with parts of its own stays that date.
export function pretendNowIs(now: Date) {
  globalThis.Date = new Proxy(theRealDate, {
    construct(realDate, dateParts) {
      if (dateParts.length == 0) {
        return new realDate(now)
      }

      return Reflect.construct(realDate, dateParts)
    },
  })
}

export function giveTheClockBack() {
  globalThis.Date = theRealDate
}
