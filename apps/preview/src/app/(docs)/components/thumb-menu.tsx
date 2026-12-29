import copy from '@/copy/thumb-menu.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { thumbMenuPlayground } from '@/docs/playgrounds/thumb-menu'
import { ThumbMenuExamples } from '@/pages/thumb-menu-examples'
import { ThumbMenuShowcase } from '@/pages/thumb-menu-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/thumb-menu',
    copy.description,
  )
}

export default function ThumbMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={thumbMenuPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThumbMenuShowcase />}
      title={copy.title}
    >
      <ThumbMenuExamples />
    </ComponentPage>
  )
}
