// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/ripple-code.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { rippleCodePlayground } from '@/docs/playgrounds/words-and-labels/ripple-code'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RippleCodeExamples } from '@/examples/words-and-labels/ripple-code-examples'
import { RippleCodeShowcase } from '@/examples/words-and-labels/ripple-code-showcase'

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
