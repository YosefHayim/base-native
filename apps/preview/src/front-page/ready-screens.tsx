import { InboxScreen, type InboxStatus } from 'touchmade/inbox-screen'

import {
  type CatalogueLiveEntry,
  catalogueEntries,
  pickLiveEntries,
} from '@/docs/catalogue'
import { componentGroups } from '@/docs/component-groups'
import { exampleApp } from '@/docs/example-app'
import { HoverLink } from '@/docs/hover-link'
import { exampleConversations } from '@/docs/inbox-example'
import { writeWithKitCounts } from '@/docs/kit-counts'
import { PhoneStage } from '@/docs/phone-stage'

import { WhenNear } from './when-near'
import words from './words.json'

const { ready } = words
const PHONE_SIDE = 262

interface ShownState {
  name: string
  status: InboxStatus
  isEmpty: boolean
}

const shownStates: readonly ShownState[] = [
  { name: ready.states.loading, status: 'loading', isEmpty: true },
  { name: ready.states.empty, status: 'ready', isEmpty: true },
  { name: ready.states.offline, status: 'offline', isEmpty: false },
  { name: ready.states.failed, status: 'failed', isEmpty: true },
]

const screenEntries = listScreens()

function listScreens(): readonly CatalogueLiveEntry[] {
  const screenGroup = componentGroups.find(function holdsScreens({ id }) {
    return id == 'screens'
  })
  const entries = pickLiveEntries(catalogueEntries)

  return entries.filter(function isScreen({ href }) {
    return screenGroup?.hrefs.includes(href) == true
  })
}

// The four moments of a screen that usually are forgotten, side by side.
export function ReadyScreens() {
  return (
    <section className="rows-section" id="rows-ready">
      <div className="rows-ready-words">
        <h2>
          {writeWithKitCounts(ready.title)}
          <span>{ready.titleEnd}</span>
        </h2>
        <p>{ready.line}</p>
      </div>

      <div id="rows-states">
        {shownStates.map(function showState({ name, status, isEmpty }) {
          return (
            <figure key={name}>
              <WhenNear style={{ width: PHONE_SIDE, height: PHONE_HEIGHT }}>
                <PhoneStage device="iphone" width={PHONE_SIDE}>
                  <InboxScreen
                    conversations={pickConversations(isEmpty)}
                    status={status}
                    onCompose={exampleApp.opensAnotherScreen}
                    onOpen={exampleApp.opensAnotherScreen}
                  />
                </PhoneStage>
              </WhenNear>
              <figcaption>{name}</figcaption>
            </figure>
          )
        })}
      </div>

      <nav aria-label={ready.list} id="rows-screen-names">
        {screenEntries.map(function showScreen({ name, href }) {
          return (
            <HoverLink key={href} href={href} hoveredStyle={null} style={null}>
              <span>{name}</span>
            </HoverLink>
          )
        })}
      </nav>
    </section>
  )
}

const PHONE_HEIGHT = 554

function pickConversations(isEmpty: boolean) {
  if (isEmpty) {
    return []
  }

  return exampleConversations
}
