import { useState } from 'react'
import { AccessibilityInfo } from 'react-native'

import { copyText } from '../../device/copy-text'

interface CopyReferenceOptions {
  reference: string
  copiedWords: string
  // A phone has no clipboard without a package, so the app copies.
  onCopy: ((reference: string) => void | Promise<void>) | undefined
}

// Copies the reference, and remembers and says that it did.
export function useCopyReference({
  reference,
  copiedWords,
  onCopy,
}: CopyReferenceOptions) {
  const [isCopied, setIsCopied] = useState(false)

  async function copyReference() {
    const hasCopied = await copyText(reference, onCopy)

    setIsCopied(hasCopied)

    if (hasCopied) {
      AccessibilityInfo.announceForAccessibility(copiedWords)
    }
  }

  return { isCopied, copyReference }
}
