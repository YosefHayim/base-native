import copy from '@/copy/ripple-code.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { rippleCodePlayground } from '@/docs/playgrounds/ripple-code'
import { RippleCodePreview } from '@/pages/ripple-code-preview'
import { RippleCodeShowcase } from '@/pages/ripple-code-showcase'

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
      <RippleCodePreview />
    </ComponentPage>
  )
}
