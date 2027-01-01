import { lazy, type ReactNode, useState } from 'react'
import type { InboxStatus } from 'touchmade/inbox-screen'

import { ActionLink } from '@/docs/shell/action-link'
import { PhoneStage } from '@/docs/stages/phone-stage'

import { WhenInReach } from './when-in-reach'
import words from './words.json'

const { apps } = words

const PHONE_SIDE = 280
const PHONE_HEIGHT = 592

const MessagesApp = lazy(async function loadMessages() {
  return { default: (await import('./app-phone-screens')).MessagesApp }
})
const SearchApp = lazy(async function loadSearch() {
  return { default: (await import('./app-phone-screens')).SearchApp }
})
const CartApp = lazy(async function loadCart() {
  return { default: (await import('./app-phone-screens')).CartApp }
})
const ConnectionApp = lazy(async function loadConnection() {
  return { default: (await import('./app-phone-screens')).ConnectionApp }
})
const SignInApp = lazy(async function loadSignIn() {
  return { default: (await import('./app-phone-screens')).SignInApp }
})

// Three phones with whole screens of the kit, each one to be used.
export function AppPhones() {
  const [status, setStatus] = useState<InboxStatus>('ready')
  const [shopScreen, setShopScreen] = useState('cart')
  const [accountScreen, setAccountScreen] = useState('sign-in')

  return (
    <section className="front-section" id="front-apps">
      <h2>{apps.title}</h2>
      <p className="front-line">{apps.line}</p>

      <div id="front-apps-phones">
        <Phone
          chosen={status}
          choices={apps.statuses}
          name={apps.messages}
          onChoose={function chooseStatus(id) {
            setStatus(id as InboxStatus)
          }}
        >
          <MessagesApp
            onRetried={function comeBack() {
              setStatus('ready')
            }}
            status={status}
          />
        </Phone>

        <Phone
          chosen={shopScreen}
          choices={apps.shopScreens}
          name={apps.shop}
          onChoose={setShopScreen}
        >
          {shopScreen == 'cart' && <CartApp />}
          {shopScreen == 'search' && <SearchApp />}
        </Phone>

        <Phone
          chosen={accountScreen}
          choices={apps.accountScreens}
          name={apps.account}
          onChoose={setAccountScreen}
        >
          {accountScreen == 'sign-in' && <SignInApp />}
          {accountScreen == 'connection' && <ConnectionApp />}
        </Phone>
      </div>

      <div id="front-apps-all">
        <ActionLink href="/components" label={apps.all} size="lg" />
      </div>
    </section>
  )
}

interface PhoneProps {
  name: string
  choices: readonly { id: string; title: string }[]
  chosen: string
  onChoose: (id: string) => void
  children: ReactNode
}

function Phone({ name, choices, chosen, onChoose, children }: PhoneProps) {
  return (
    <figure aria-label={name}>
      <figcaption>{name}</figcaption>

      <div className="front-chips">
        {choices.map(function showChoice({ id, title }) {
          return (
            <button
              aria-pressed={id == chosen}
              key={id}
              onClick={function choose() {
                onChoose(id)
              }}
              type="button"
            >
              {title}
            </button>
          )
        })}
      </div>

      <div className="front-phone-room">
        <WhenInReach height={PHONE_HEIGHT}>
          <PhoneStage device="iphone" width={PHONE_SIDE}>
            {children}
          </PhoneStage>
        </WhenInReach>
      </div>
    </figure>
  )
}
