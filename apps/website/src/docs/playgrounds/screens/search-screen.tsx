import { type SearchRequest, SearchScreen } from 'touchmade/search-screen'

import copy from '@/copy/search-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import en from '@/en.json'
import { findInStudio } from '@/examples/screens/search-screen-studio'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

const firstRequest = { text: copy.searchFound, filterIds: [] }

async function findThings(
  request: Pick<SearchRequest, 'text' | 'filterIds'> = firstRequest,
) {
  return findInStudio(request)
}

async function findNothing() {
  return { groups: [] }
}

async function loseConnection(): Promise<{ groups: [] }> {
  throw new Error('Network request failed')
}

// The code under the phone shows what each of them answers.
runsLine(findThings, {
  handlerName: 'search',
  line: "return Promise.resolve({ groups: [{ id: 'pieces', title: 'Pieces', results: [{ id: 'tall-mug', title: 'Tall mug' }] }] })",
  uses: SearchScreen,
})

runsLine(findNothing, {
  handlerName: 'search',
  line: 'return Promise.resolve({ groups: [] })',
  uses: SearchScreen,
})

runsLine(loseConnection, {
  handlerName: 'search',
  line: "return Promise.reject(new Error('No connection'))",
  uses: SearchScreen,
})

export const searchScreenPlayground = createPlayground({
  control: SearchScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/search-screen': { SearchScreen } },
  isScreen: true,
  start: (
    <SearchScreen
      defaultRecent={copy.recent}
      defaultSearch={copy.searchFound}
      filters={copy.filters}
      ideas={copy.ideas}
      onOpen={exampleApp.opensAnotherScreen}
      onSearch={findThings}
    />
  ),
  kinds: {
    onSearch: {
      type: 'examples',
      examples: {
        [copy.answerFinds]: findThings,
        [copy.answerNothing]: findNothing,
        [copy.answerFails]: loseConnection,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onAsk: opensScreen,
    onBack: opensScreen,
    onRecentChange: opensScreen,
  },
  dataTypes: { filters: 'SearchFilter[]' },
})
