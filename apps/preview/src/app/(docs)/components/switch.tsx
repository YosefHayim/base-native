import copy from '@/copy/switch.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { switchPlayground } from '@/docs/playgrounds/switch'
import { SwitchPreview } from '@/pages/switch-preview'
import { SwitchShowcase } from '@/pages/switch-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/switch',
    copy.description,
  )
}

export default function SwitchPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={switchPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwitchShowcase />}
      title={copy.title}
    >
      <SwitchPreview />
    </ComponentPage>
  )
}
