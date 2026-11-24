import { useState } from 'react'

import { ComponentPage } from '@/docs/component-page'
import copy from '@/copy/toggle-group.json'
import { ToggleGroupPreview } from '@/pages/toggle-group-preview'

export function ToggleGroupPage() {
  const [pickedChoice, setPickedChoice] = useState(copy.left)

  function handleChoiceChange(nextChoice: string) {
    setPickedChoice(nextChoice)
  }

  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/toggle-group"
      title={copy.title}
    >
      <ToggleGroupPreview
        pickedChoice={pickedChoice}
        onChoiceChange={handleChoiceChange}
      />
    </ComponentPage>
  )
}
