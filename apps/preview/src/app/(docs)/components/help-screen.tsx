import copy from '@/copy/help-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { helpScreenPlayground } from '@/docs/playgrounds/screens/help-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { HelpScreenExamples } from '@/examples/screens/help-screen-examples'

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
