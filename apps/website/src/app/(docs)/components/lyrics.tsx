// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LyricsExamples } from '@/components/media/lyrics/examples'
import { lyricsPlayground } from '@/components/media/lyrics/playground'
import { LyricsShowcase } from '@/components/media/lyrics/showcase'
import copy from '@/components/media/lyrics/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/lyrics',
    copy.description,
  )
}

export default function LyricsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={lyricsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LyricsShowcase />}
      title={copy.title}
    >
      <LyricsExamples />
    </ComponentPage>
  )
}
