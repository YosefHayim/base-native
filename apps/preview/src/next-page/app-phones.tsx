import { lazy, type ReactNode, useState } from 'react'
import type { InboxStatus } from 'touchmade/inbox-screen'

import { componentGroups } from '@/docs/catalogue/component-groups'
import { HoverLink } from '@/docs/shell/hover-link'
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

const screenGroup = componentGroups.find(function holdsScreens({ id }) {
  return id == 'screens'
})

// Three phones with whole screens of the kit, each one to be used.
export function AppPhones() {
  const [status, setStatus] = useState<InboxStatus>('ready')
  const [shopScreen, setShopScreen] = useState('cart')
  const [accountScreen, setAccountScreen] = useState('sign-in')

  return (
    <section className="rows-section" id="next-apps">
      <h2>{apps.title}</h2>
      <p className="next-line">{apps.line}</p>

      <div id="next-apps-phones">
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

      <nav aria-label={apps.list} id="next-apps-names">
        {screenGroup?.components.map(function showScreen({ name, href }) {
          return (
            <HoverLink hoveredStyle={null} href={href} key={href} style={null}>
              <span>{name}</span>
            </HoverLink>
          )
        })}
      </nav>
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

      <div className="next-chips">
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

      <div className="next-phone-room">
        <WhenInReach height={PHONE_HEIGHT}>
          <PhoneStage device="iphone" width={PHONE_SIDE}>
            {children}
          </PhoneStage>
        </WhenInReach>
      </div>
    </figure>
  )
}
