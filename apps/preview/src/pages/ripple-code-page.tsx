import copy from '@/copy/ripple-code.json'
import { ComponentPage } from '@/docs/component-page'
import { rippleCodePlayground } from '@/docs/playgrounds/ripple-code'
import { RippleCodePreview } from '@/pages/ripple-code-preview'
import { RippleCodeShowcase } from '@/pages/ripple-code-showcase'

export function RippleCodePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rippleCodePlayground}
      previewPath="/preview/ripple-code"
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
