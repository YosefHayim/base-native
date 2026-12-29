import copy from '@/copy/play-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { playButtonPlayground } from '@/docs/playgrounds/play-button'
import { PlayButtonExamples } from '@/pages/play-button-examples'
import { PlayButtonShowcase } from '@/pages/play-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/play-button',
    copy.description,
  )
}

export default function PlayButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={playButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlayButtonShowcase />}
      title={copy.title}
    >
      <PlayButtonExamples />
    </ComponentPage>
  )
}
