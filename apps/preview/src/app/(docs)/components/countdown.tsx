import copy from '@/copy/countdown.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { countdownPlayground } from '@/docs/playgrounds/countdown'
import { CountdownExamples } from '@/pages/countdown-examples'
import { CountdownShowcase } from '@/pages/countdown-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/countdown',
    copy.description,
  )
}

export default function CountdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={countdownPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CountdownShowcase />}
      title={copy.title}
    >
      <CountdownExamples />
    </ComponentPage>
  )
}
