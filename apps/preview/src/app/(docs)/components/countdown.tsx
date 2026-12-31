// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/countdown.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { countdownPlayground } from '@/docs/playgrounds/dates-and-times/countdown'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CountdownExamples } from '@/examples/dates-and-times/countdown-examples'
import { CountdownShowcase } from '@/examples/dates-and-times/countdown-showcase'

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
