import { InviteScreenExamples } from '@/components/screens/invite-screen/examples'
import { inviteScreenPlayground } from '@/components/screens/invite-screen/playground'
import copy from '@/components/screens/invite-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/invite-screen',
    copy.description,
  )
}

export default function InviteScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inviteScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('InviteWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="invite" />}
      title={copy.title}
    >
      <InviteScreenExamples />
    </ComponentPage>
  )
}
