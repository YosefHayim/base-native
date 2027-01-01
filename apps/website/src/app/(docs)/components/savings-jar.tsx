// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SavingsJarExamples } from '@/components/play/savings-jar/examples'
import { savingsJarPlayground } from '@/components/play/savings-jar/playground'
import { SavingsJarShowcase } from '@/components/play/savings-jar/showcase'
import copy from '@/components/play/savings-jar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
