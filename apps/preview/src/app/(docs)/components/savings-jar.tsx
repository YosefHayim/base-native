import copy from '@/copy/savings-jar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { savingsJarPlayground } from '@/docs/playgrounds/savings-jar'
import { SavingsJarExamples } from '@/pages/savings-jar-examples'
import { SavingsJarShowcase } from '@/pages/savings-jar-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/savings-jar',
    copy.description,
  )
}

export default function SavingsJarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={savingsJarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SavingsJarShowcase />}
      title={copy.title}
    >
      <SavingsJarExamples />
    </ComponentPage>
  )
}
