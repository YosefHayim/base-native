import { SearchScreen } from 'base-native/search-screen'

import copy from '@/copy/search-screen.json'
import { searchStudio } from '@/pages/search-screen-studio'

import { exampleApp } from '../example-app'
import { ScreenSample } from './screen-sample'

export function SearchScreenSample() {
  return (
    <ScreenSample>
      <SearchScreen
        defaultSearch={copy.searchFound}
        filters={copy.filters}
        onOpen={exampleApp.opensAnotherScreen}
        onSearch={searchStudio}
      />
    </ScreenSample>
  )
}
