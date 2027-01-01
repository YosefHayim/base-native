import { lazy, Suspense, useState } from 'react'

import { usePointedPiece } from './use-pointed-piece'

// Loads when somebody first rests on a name.
const PreviewCard = lazy(async function loadPreviewCard() {
  const { PreviewCard } = await import('./preview-card')

  return { default: PreviewCard }
})

// Beside the list: the component whose name the mouse rests on.
export function ListPreview() {
  const pointed = usePointedPiece()
  const [hasPointed, setHasPointed] = useState(false)

  if (pointed != null && hasPointed == false) {
    setHasPointed(true)
  }

  if (hasPointed == false) {
    return null
  }

  return (
    <Suspense fallback={null}>
      <PreviewCard pointed={pointed} />
    </Suspense>
  )
}
