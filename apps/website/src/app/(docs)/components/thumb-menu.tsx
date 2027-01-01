// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ThumbMenuExamples } from '@/components/buttons/thumb-menu/examples'
import { thumbMenuPlayground } from '@/components/buttons/thumb-menu/playground'
import { ThumbMenuShowcase } from '@/components/buttons/thumb-menu/showcase'
import copy from '@/components/buttons/thumb-menu/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
