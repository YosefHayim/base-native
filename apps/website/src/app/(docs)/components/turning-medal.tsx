// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TurningMedalExamples } from '@/components/play/turning-medal/examples'
import { turningMedalPlayground } from '@/components/play/turning-medal/playground'
import { TurningMedalShowcase } from '@/components/play/turning-medal/showcase'
import copy from '@/components/play/turning-medal/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
