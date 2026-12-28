import copy from '@/copy/savings-jar.json'
import { ComponentPage } from '@/docs/component-page'
import { savingsJarPlayground } from '@/docs/playgrounds/savings-jar'
import { SavingsJarPreview } from '@/pages/savings-jar-preview'
import { SavingsJarShowcase } from '@/pages/savings-jar-showcase'

export function SavingsJarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={savingsJarPlayground}
      previewPath="/preview/savings-jar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SavingsJarShowcase />}
      title={copy.title}
    >
      <SavingsJarPreview />
    </ComponentPage>
  )
}
