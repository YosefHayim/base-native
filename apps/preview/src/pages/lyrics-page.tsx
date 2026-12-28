import copy from '@/copy/lyrics.json'
import { ComponentPage } from '@/docs/component-page'
import { lyricsPlayground } from '@/docs/playgrounds/lyrics'
import { LyricsPreview } from '@/pages/lyrics-preview'
import { LyricsShowcase } from '@/pages/lyrics-showcase'

export function LyricsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={lyricsPlayground}
      previewPath="/preview/lyrics"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LyricsShowcase />}
      title={copy.title}
    >
      <LyricsPreview />
    </ComponentPage>
  )
}
