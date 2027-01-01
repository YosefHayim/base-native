// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PlayButtonExamples } from '@/components/media/play-button/examples'
import { playButtonPlayground } from '@/components/media/play-button/playground'
import { PlayButtonShowcase } from '@/components/media/play-button/showcase'
import copy from '@/components/media/play-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
