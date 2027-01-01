import copy from '@/copy/welcome-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { welcomeScreenPlayground } from '@/docs/playgrounds/screens/welcome-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { WelcomeScreenExamples } from '@/examples/screens/welcome-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/welcome-screen',
    copy.description,
  )
}

export default function WelcomeScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={welcomeScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('WelcomeWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="welcome" />}
      title={copy.title}
    >
      <WelcomeScreenExamples />
    </ComponentPage>
  )
}
