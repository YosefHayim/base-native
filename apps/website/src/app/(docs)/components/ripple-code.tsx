// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RippleCodeExamples } from '@/components/words-and-labels/ripple-code/examples'
import { rippleCodePlayground } from '@/components/words-and-labels/ripple-code/playground'
import { RippleCodeShowcase } from '@/components/words-and-labels/ripple-code/showcase'
import copy from '@/components/words-and-labels/ripple-code/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/ripple-code',
    copy.description,
  )
}

export default function RippleCodePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rippleCodePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RippleCodeShowcase />}
      title={copy.title}
    >
      <RippleCodeExamples />
    </ComponentPage>
  )
}
