// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/lyrics.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { lyricsPlayground } from '@/docs/playgrounds/media/lyrics'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LyricsExamples } from '@/examples/media/lyrics-examples'
import { LyricsShowcase } from '@/examples/media/lyrics-showcase'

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
