// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DoubleTapLikeExamples } from '@/components/media/double-tap-like/examples'
import { doubleTapLikePlayground } from '@/components/media/double-tap-like/playground'
import { DoubleTapLikeShowcase } from '@/components/media/double-tap-like/showcase'
import copy from '@/components/media/double-tap-like/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/double-tap-like',
    copy.description,
  )
}

export default function DoubleTapLikePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={doubleTapLikePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DoubleTapLikeShowcase />}
      title={copy.title}
    >
      <DoubleTapLikeExamples />
    </ComponentPage>
  )
}
