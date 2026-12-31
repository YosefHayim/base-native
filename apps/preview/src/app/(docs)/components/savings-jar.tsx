// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/savings-jar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { savingsJarPlayground } from '@/docs/playgrounds/play/savings-jar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SavingsJarExamples } from '@/examples/play/savings-jar-examples'
import { SavingsJarShowcase } from '@/examples/play/savings-jar-showcase'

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
