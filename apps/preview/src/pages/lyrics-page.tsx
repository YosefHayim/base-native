import copy from '@/copy/lyrics.json'
import { ComponentPage } from '@/docs/component-page'
import { LyricsPreview } from '@/pages/lyrics-preview'
import { LyricsShowcase } from '@/pages/lyrics-showcase'

export function LyricsPage() {
  return (
    <ComponentPage
      description={copy.description}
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
