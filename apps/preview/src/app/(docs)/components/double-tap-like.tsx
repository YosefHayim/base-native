// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/double-tap-like.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { doubleTapLikePlayground } from '@/docs/playgrounds/media/double-tap-like'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DoubleTapLikeExamples } from '@/examples/media/double-tap-like-examples'
import { DoubleTapLikeShowcase } from '@/examples/media/double-tap-like-showcase'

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
