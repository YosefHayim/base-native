import copy from '@/copy/help-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { helpScreenPlayground } from '@/docs/playgrounds/help-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { HelpScreenExamples } from '@/pages/help-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/help-screen',
    copy.description,
  )
}

export default function HelpScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={helpScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('HelpWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="help" />}
      title={copy.title}
    >
      <HelpScreenExamples />
    </ComponentPage>
  )
}
