import copy from '@/copy/story-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { storyViewerPlayground } from '@/docs/playgrounds/story-viewer'
import { StoryViewerPreview } from '@/pages/story-viewer-preview'
import { StoryViewerShowcase } from '@/pages/story-viewer-showcase'

export function StoryViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={storyViewerPlayground}
      previewPath="/preview/story-viewer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StoryViewerShowcase />}
      title={copy.title}
    >
      <StoryViewerPreview />
    </ComponentPage>
  )
}
