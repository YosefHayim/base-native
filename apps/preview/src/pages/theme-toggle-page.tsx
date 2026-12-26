import copy from '@/copy/theme-toggle.json'
import { ComponentPage } from '@/docs/component-page'
import { ThemeTogglePreview } from '@/pages/theme-toggle-preview'
import { ThemeToggleShowcase } from '@/pages/theme-toggle-showcase'

export function ThemeTogglePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/theme-toggle"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThemeToggleShowcase />}
      title={copy.title}
    >
      <ThemeTogglePreview />
    </ComponentPage>
  )
}
