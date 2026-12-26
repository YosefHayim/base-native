import { Item, ItemGroup, ItemTitle } from 'base-native/item'
import { PullToRefresh } from 'base-native/pull-to-refresh'

import copy from '@/copy/pull-to-refresh.json'

import { createPlayground } from '../playground-section/playground'

const cues = {
  pullingCue: copy.pullingCue,
  readyCue: copy.readyCue,
  refreshingCue: copy.refreshingCue,
  doneCue: copy.doneCue,
}

export const pullToRefreshPlayground = createPlayground({
  control: PullToRefresh,
  apiRows: copy.api,
  importsByPath: {
    'base-native/item': { Item, ItemGroup, ItemTitle },
    'base-native/pull-to-refresh': { PullToRefresh },
  },
  start: (
    <PullToRefresh cues={cues}>
      <ItemGroup>
        <Item variant="outline">
          <ItemTitle>{copy.firstLine}</ItemTitle>
        </Item>
        <Item variant="outline">
          <ItemTitle>{copy.secondLine}</ItemTitle>
        </Item>
        <Item variant="outline">
          <ItemTitle>{copy.thirdLine}</ItemTitle>
        </Item>
      </ItemGroup>
    </PullToRefresh>
  ),
  isWide: true,
})
