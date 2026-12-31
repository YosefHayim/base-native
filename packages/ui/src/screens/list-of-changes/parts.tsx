import { useState } from 'react'

import type { WhatsNewWords } from '../whats-new-screen/words'

interface OpenChangeOptions {
  title: string
  words: WhatsNewWords
  onTry: (() => void) | undefined
}

// Once a change was opened, its link says that it was seen.
export function useOpenChange({ title, words, onTry }: OpenChangeOptions) {
  const [isOpened, setIsOpened] = useState(false)
  let openLabel = words.open

  if (isOpened) {
    openLabel = words.opened
  }

  function openChange() {
    setIsOpened(true)
    onTry?.()
  }

  const spokenLabel = `${openLabel}: ${title}`

  return { isOpened, openLabel, spokenLabel, openChange }
}
