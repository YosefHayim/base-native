import copy from '@/copy/background-pattern.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { backgroundPatternPlayground } from '@/docs/playgrounds/background-pattern'
import { BackgroundPatternPreview } from '@/pages/background-pattern-preview'
import { BackgroundPatternShowcase } from '@/pages/background-pattern-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/background-pattern',
    copy.description,
  )
}

export default function BackgroundPatternPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={backgroundPatternPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BackgroundPatternShowcase />}
      title={copy.title}
    >
      <BackgroundPatternPreview />
    </ComponentPage>
  )
}
