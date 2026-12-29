import copy from '@/copy/theme-toggle.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { themeTogglePlayground } from '@/docs/playgrounds/theme-toggle'
import { ThemeToggleExamples } from '@/pages/theme-toggle-examples'
import { ThemeToggleShowcase } from '@/pages/theme-toggle-showcase'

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
