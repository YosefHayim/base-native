// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/turning-medal.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { turningMedalPlayground } from '@/docs/playgrounds/play/turning-medal'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TurningMedalExamples } from '@/examples/play/turning-medal-examples'
import { TurningMedalShowcase } from '@/examples/play/turning-medal-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/turning-medal',
    copy.description,
  )
}

export default function TurningMedalPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={turningMedalPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TurningMedalShowcase />}
      title={copy.title}
    >
      <TurningMedalExamples />
    </ComponentPage>
  )
}
