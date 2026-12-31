// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/theme-toggle.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { themeTogglePlayground } from '@/docs/playgrounds/theme/theme-toggle'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ThemeToggleExamples } from '@/examples/theme/theme-toggle-examples'
import { ThemeToggleShowcase } from '@/examples/theme/theme-toggle-showcase'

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
