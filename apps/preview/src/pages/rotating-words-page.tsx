import copy from '@/copy/rotating-words.json'
import { ComponentPage } from '@/docs/component-page'
import { RotatingWordsPreview } from '@/pages/rotating-words-preview'
import { RotatingWordsShowcase } from '@/pages/rotating-words-showcase'

export function RotatingWordsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/rotating-words"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RotatingWordsShowcase />}
      title={copy.title}
    >
      <RotatingWordsPreview />
    </ComponentPage>
  )
}
