// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/thumb-menu.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { thumbMenuPlayground } from '@/docs/playgrounds/buttons/thumb-menu'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ThumbMenuExamples } from '@/examples/buttons/thumb-menu-examples'
import { ThumbMenuShowcase } from '@/examples/buttons/thumb-menu-showcase'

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
