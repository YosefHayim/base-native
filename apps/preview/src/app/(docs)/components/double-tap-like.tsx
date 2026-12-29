import copy from '@/copy/double-tap-like.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { doubleTapLikePlayground } from '@/docs/playgrounds/double-tap-like'
import { DoubleTapLikeExamples } from '@/pages/double-tap-like-examples'
import { DoubleTapLikeShowcase } from '@/pages/double-tap-like-showcase'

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
