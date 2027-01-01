import { type ComponentProps, useState } from 'react'
import {
  type TwoFactorCheck,
  TwoFactorScreen,
} from 'touchmade/two-factor-screen'

import copy from '@/components/screens/two-factor-screen/words.json'

import { exampleApp, waitLikeANetwork } from './example-app'

interface TwoFactorExampleProps {
  status?: 'ready' | 'offline'
  // What the server answers when it is asked for a key. A key without it.
  onMakeKey?: () => ReturnType<typeof twoFactorServer.makesKey>
  onCheckCode?: ComponentProps<typeof TwoFactorScreen>['onCheckCode']
}

// Stands in for the server. The key and the codes are invented and open nothing.
export const twoFactorServer = {
  async makesKey() {
    await waitLikeANetwork()

    return { address: copy.address, key: copy.key }
  },

  async neverMakesKey(): Promise<never> {
    return new Promise(function wait() {})
  },

  async losesConnection(): Promise<never> {
    await waitLikeANetwork()

    throw new Error('Network request failed')
  },

  async makesPasskey() {
    await waitLikeANetwork()

    return { recoveryCodes: copy.recoveryCodes }
  },

  async checksCode({ code }: TwoFactorCheck = { way: 'app', code: '' }) {
    await waitLikeANetwork()

    if (code == copy.rightCode) {
      return { recoveryCodes: copy.recoveryCodes }
    }

    return { message: copy.wrongCode }
  },

  async refusesAtOnce() {
    return { message: copy.wrongCode }
  },
}

export function TwoFactorExample({
  status = 'ready',
  onMakeKey = twoFactorServer.makesKey,
  onCheckCode = twoFactorServer.checksCode,
}: TwoFactorExampleProps) {
  // Done leaves the screen in an app. Here it starts again.
  const [round, setRound] = useState(0)

  return (
    <TwoFactorScreen
      account={copy.account}
      autoFocus={false}
      defaultPhone={copy.phone}
      key={round}
      status={status}
      onCheckCode={onCheckCode}
      onDone={function startAgain() {
        setRound(round + 1)
      }}
      onMakeKey={onMakeKey}
      onOpenApp={exampleApp.opensAnotherScreen}
      onPasskey={twoFactorServer.makesPasskey}
      onSaveCodes={exampleApp.saysYes}
      onSendText={exampleApp.saysYes}
    />
  )
}
