// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/play-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { playButtonPlayground } from '@/docs/playgrounds/media/play-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PlayButtonExamples } from '@/examples/media/play-button-examples'
import { PlayButtonShowcase } from '@/examples/media/play-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/play-button',
    copy.description,
  )
}

export default function PlayButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={playButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlayButtonShowcase />}
      title={copy.title}
    >
      <PlayButtonExamples />
    </ComponentPage>
  )
}
