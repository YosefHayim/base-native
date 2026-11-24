import copy from '@/copy/video-player.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { VideoPlayerPreview } from '@/pages/video-player-preview'

export function VideoPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/video-player"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <VideoPlayerPreview />
    </ComponentPage>
  )
}
