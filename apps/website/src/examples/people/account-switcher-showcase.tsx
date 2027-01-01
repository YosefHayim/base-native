import { useState } from 'react'
import { AccountSwitcher } from 'touchmade/account-switcher'

import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { waitLikeANetwork } from '@/docs/example-apps/example-app'

import { club, personal, studio, work } from './account-switcher-accounts'

export function AccountSwitcherShowcase() {
  const [accounts, setAccounts] = useState([personal, studio, club])
  const [accountId, setAccountId] = useState(personal.id)

  async function openAccount(nextId: string) {
    await waitLikeANetwork()
    setAccountId(nextId)
  }

  function addWork() {
    setAccounts([...accounts, work])
    setAccountId(work.id)
  }

  let addAccount: { onAddPress?: () => void } = { onAddPress: addWork }

  if (accounts.includes(work)) {
    addAccount = {}
  }

  return (
    <ShowcaseSheet>
      <AccountSwitcher
        {...addAccount}
        accounts={accounts}
        entrance="none"
        value={accountId}
        onSwitch={openAccount}
      />
    </ShowcaseSheet>
  )
}
