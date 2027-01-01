import { HelpScreenExamples } from '@/components/screens/help-screen/examples'
import { helpScreenPlayground } from '@/components/screens/help-screen/playground'
import copy from '@/components/screens/help-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'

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
