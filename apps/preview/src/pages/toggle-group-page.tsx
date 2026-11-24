import { useState } from 'react'
import copy from '@/copy/toggle-group.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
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
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <ToggleGroupPreview
        pickedChoice={pickedChoice}
        onChoiceChange={handleChoiceChange}
      />
    </ComponentPage>
  )
}
