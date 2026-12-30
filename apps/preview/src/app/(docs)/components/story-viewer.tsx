// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/story-viewer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { storyViewerPlayground } from '@/docs/playgrounds/media/story-viewer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StoryViewerExamples } from '@/examples/media/story-viewer-examples'
import { StoryViewerShowcase } from '@/examples/media/story-viewer-showcase'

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
