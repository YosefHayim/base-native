// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AccountSwitcherExamples } from '@/components/people/account-switcher/examples'
import { accountSwitcherPlayground } from '@/components/people/account-switcher/playground'
import { AccountSwitcherShowcase } from '@/components/people/account-switcher/showcase'
import copy from '@/components/people/account-switcher/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/account-switcher',
    copy.description,
  )
}

export default function AccountSwitcherPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={accountSwitcherPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountSwitcherShowcase />}
      title={copy.title}
    >
      <AccountSwitcherExamples />
    </ComponentPage>
  )
}
