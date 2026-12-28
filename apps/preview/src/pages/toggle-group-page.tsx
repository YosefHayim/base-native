import { useState } from 'react'
import copy from '@/copy/toggle-group.json'
import { ComponentPage } from '@/docs/component-page'
import { toggleGroupPlayground } from '@/docs/playgrounds/toggle-group'
import { ToggleGroupPreview } from '@/pages/toggle-group-preview'
import { ToggleGroupShowcase } from '@/pages/toggle-group-showcase'

export function ToggleGroupPage() {
  const [pickedChoice, setPickedChoice] = useState(copy.left)

  function handleChoiceChange(nextChoice: string) {
    setPickedChoice(nextChoice)
  }

  return (
    <ComponentPage
      description={copy.description}
      playground={toggleGroupPlayground}
      previewPath="/preview/toggle-group"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ToggleGroupShowcase />}
      title={copy.title}
    >
      <ToggleGroupPreview
        pickedChoice={pickedChoice}
        onChoiceChange={handleChoiceChange}
      />
    </ComponentPage>
  )
}
