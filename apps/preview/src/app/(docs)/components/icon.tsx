import copy from '@/copy/icon.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { iconPlayground } from '@/docs/playgrounds/icon'
import { IconExamples } from '@/pages/icon-examples'
import { IconShowcase } from '@/pages/icon-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/icon', copy.description)
}

export default function IconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={iconPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IconShowcase />}
      title={copy.title}
    >
      <IconExamples />
    </ComponentPage>
  )
}
