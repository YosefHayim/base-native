const QUESTION = '.consent'
const QUESTION_CARD = '.consent-card'

// With its settings open the question may lie over a part on a phone, or the
// part would have no room at all.
const MOST_ROOM = 240

// How much of the lower edge the question about counting visits needs. Its place
// is read without its movement, so a part never follows that.
export function measureQuestionRoom(): number {
  const card = document.querySelector<HTMLElement>(QUESTION_CARD)

  if (card == null) {
    return 0
  }

  return Math.min(MOST_ROOM, window.innerHeight - card.offsetTop)
}

// Also hears when the question is answered and leaves.
export function followQuestion(onChange: () => void): () => void {
  const card = document.querySelector(QUESTION_CARD)
  const sizeWatcher = new ResizeObserver(onChange)

  if (card != null) {
    sizeWatcher.observe(card)
  }

  return function stopFollowing() {
    sizeWatcher.disconnect()
  }
}

export function isInQuestion(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(QUESTION) != null
}

// What stands around the question in the page, from the inside out.
export function listQuestionHolders(root: Element): Element[] {
  const holders: Element[] = []
  let holder = root.querySelector(QUESTION)?.parentElement

  while (holder != null && holder != root) {
    holders.push(holder)
    holder = holder.parentElement
  }

  return holders
}

// Everything behind the stage except the question, which can always be answered.
export function listPagesBehind(
  root: Element,
  stage: Element | null,
): Element[] {
  const question = root.querySelector(QUESTION)
  const holders = [...listQuestionHolders(root), root]
  const pages = holders.flatMap(function listChildren(page) {
    return [...page.children]
  })

  return pages.filter(function standsBehind(page) {
    return (
      page != stage &&
      page != question &&
      holders.includes(page) == false &&
      page.hasAttribute('inert') == false
    )
  })
}
