import copy from '@/copy/hundred-squares.json'
import { ComponentPage } from '@/docs/component-page'
import { hundredSquaresPlayground } from '@/docs/playgrounds/hundred-squares'
import { HundredSquaresPreview } from '@/pages/hundred-squares-preview'
import { HundredSquaresShowcase } from '@/pages/hundred-squares-showcase'

export function HundredSquaresPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hundredSquaresPlayground}
      previewPath="/preview/hundred-squares"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HundredSquaresShowcase />}
      title={copy.title}
    >
      <HundredSquaresPreview />
    </ComponentPage>
  )
}
