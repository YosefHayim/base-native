import copy from '@/copy/story-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { storyViewerPlayground } from '@/docs/playgrounds/story-viewer'
import { StoryViewerExamples } from '@/pages/story-viewer-examples'
import { StoryViewerShowcase } from '@/pages/story-viewer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/story-viewer',
    copy.description,
  )
}

export default function StoryViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={storyViewerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StoryViewerShowcase />}
      title={copy.title}
    >
      <StoryViewerExamples />
    </ComponentPage>
  )
}
