import copy from '@/copy/lyrics.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { lyricsPlayground } from '@/docs/playgrounds/lyrics'
import { LyricsExamples } from '@/pages/lyrics-examples'
import { LyricsShowcase } from '@/pages/lyrics-showcase'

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
