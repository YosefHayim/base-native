import copy from '@/copy/invite-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { inviteScreenPlayground } from '@/docs/playgrounds/invite-screen'
import { describeWords } from '@/docs/screen-words'
import { InviteScreenExamples } from '@/pages/invite-screen-examples'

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
