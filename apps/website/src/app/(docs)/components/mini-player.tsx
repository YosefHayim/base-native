// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MiniPlayerExamples } from '@/components/media/mini-player/examples'
import { miniPlayerPlayground } from '@/components/media/mini-player/playground'
import { MiniPlayerShowcase } from '@/components/media/mini-player/showcase'
import copy from '@/components/media/mini-player/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mini-player',
    copy.description,
  )
}

export default function MiniPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={miniPlayerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MiniPlayerShowcase />}
      title={copy.title}
    >
      <MiniPlayerExamples />
    </ComponentPage>
  )
}
