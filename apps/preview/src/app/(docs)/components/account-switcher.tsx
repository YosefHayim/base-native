// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/account-switcher.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { accountSwitcherPlayground } from '@/docs/playgrounds/people/account-switcher'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountSwitcherExamples } from '@/examples/people/account-switcher-examples'
import { AccountSwitcherShowcase } from '@/examples/people/account-switcher-showcase'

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
