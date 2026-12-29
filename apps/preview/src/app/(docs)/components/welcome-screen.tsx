import copy from '@/copy/welcome-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { welcomeScreenPlayground } from '@/docs/playgrounds/welcome-screen'
import { describeWords } from '@/docs/screen-words'
import { WelcomeScreenExamples } from '@/pages/welcome-screen-examples'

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
