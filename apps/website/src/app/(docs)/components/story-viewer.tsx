// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StoryViewerExamples } from '@/components/media/story-viewer/examples'
import { storyViewerPlayground } from '@/components/media/story-viewer/playground'
import { StoryViewerShowcase } from '@/components/media/story-viewer/showcase'
import copy from '@/components/media/story-viewer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
