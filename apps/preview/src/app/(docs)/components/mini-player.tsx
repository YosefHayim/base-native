// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/mini-player.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { miniPlayerPlayground } from '@/docs/playgrounds/media/mini-player'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MiniPlayerExamples } from '@/examples/media/mini-player-examples'
import { MiniPlayerShowcase } from '@/examples/media/mini-player-showcase'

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
