import type { ComponentProps } from 'react'
import { type SearchAnswer, SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'

import { searchStudio } from './search-screen-studio'

const priceFilter = ['under-20']

export function SearchScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.startLine} name={copy.states.start}>
        <ExampleSearch />
      </ScreenState>
      <ScreenState line={copy.states.foundLine} name={copy.states.found}>
        <ExampleSearch defaultSearch={copy.searchFound} />
      </ScreenState>
      <ScreenState line={copy.states.nothingLine} name={copy.states.nothing}>
        <ExampleSearch
          defaultFilterIds={priceFilter}
          defaultSearch={copy.searchNothing}
        />
      </ScreenState>
      <ScreenState line={copy.states.typoLine} name={copy.states.typo}>
        <ExampleSearch
          defaultSearch={copy.searchTypo}
          onAsk={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.waitingLine} name={copy.states.waiting}>
        <ExampleSearch
          defaultSearch={copy.searchFound}
          onSearch={neverAnswers}
        />
      </ScreenState>
      <ScreenState line={copy.states.failedLine} name={copy.states.failed}>
        <ExampleSearch
          defaultSearch={copy.searchFound}
          onSearch={losesConnection}
        />
      </ScreenState>
      <ScreenState line={copy.states.offlineLine} name={copy.states.offline}>
        <ExampleSearch defaultSearch={copy.searchFound} offline={true} />
      </ScreenState>
    </ScreenStates>
  )
}

function ExampleSearch(
  ownSettings: Partial<ComponentProps<typeof SearchScreen>>,
) {
  return (
    <SearchScreen
      defaultRecent={copy.recent}
      filters={copy.filters}
      ideas={copy.ideas}
      onBack={exampleApp.opensAnotherScreen}
      onOpen={exampleApp.opensAnotherScreen}
      onSearch={searchStudio}
      {...ownSettings}
    />
  )
}

async function neverAnswers(): Promise<SearchAnswer> {
  await exampleApp.neverAnswers()

  return { groups: [] }
}

async function losesConnection(): Promise<SearchAnswer> {
  await exampleApp.losesConnection()

  return { groups: [] }
}
