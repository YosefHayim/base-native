// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ThemeToggleExamples } from '@/components/theme/theme-toggle/examples'
import { themeTogglePlayground } from '@/components/theme/theme-toggle/playground'
import { ThemeToggleShowcase } from '@/components/theme/theme-toggle/showcase'
import copy from '@/components/theme/theme-toggle/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/theme-toggle',
    copy.description,
  )
}

export default function ThemeTogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={themeTogglePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThemeToggleShowcase />}
      title={copy.title}
    >
      <ThemeToggleExamples />
    </ComponentPage>
  )
}
