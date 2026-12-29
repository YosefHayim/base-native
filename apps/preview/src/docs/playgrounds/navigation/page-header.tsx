import { Item, ItemGroup, ItemTitle } from 'touchmade/item'
import { MovingBackground } from 'touchmade/moving-background'
import { PageHeader } from 'touchmade/page-header'

import copy from '@/copy/page-header.json'

import { createPlayground } from '@/docs/playground-section/playground'

const crumbs = [
  { id: 'trips', label: 'Trips' },
  { id: 'walks', label: 'Walks' },
  { id: 'green-gorge', label: 'Green gorge' },
]

const screenSize = {
  width: 300,
  maxWidth: '100%',
  height: 440,
  borderRadius: 16,
} as const
const wholePicture = { flex: 1 }

export const pageHeaderPlayground = createPlayground({
  control: PageHeader,
  apiRows: copy.api,
  importsByPath: {
    'touchmade/item': { Item, ItemGroup, ItemTitle },
    'touchmade/moving-background': { MovingBackground },
    'touchmade/page-header': { PageHeader },
  },
  start: (
    <PageHeader
      crumbs={crumbs}
      description={copy.showcaseOpenLine}
      picture={
        <MovingBackground
          color="#0f766e"
          style={wholePicture}
          variant="lines"
        />
      }
      primaryLabel={copy.join}
      secondaryLabel={copy.share}
      style={screenSize}
      title={copy.showcaseTitle}
    >
      <ItemGroup>
        <Item>
          <ItemTitle>{copy.plan[0]?.words}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.plan[1]?.words}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.plan[2]?.words}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.plan[3]?.words}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.plan[4]?.words}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.plan[5]?.words}</ItemTitle>
        </Item>
      </ItemGroup>
    </PageHeader>
  ),
  leavesOut: ['scroll'],
  kinds: {
    topInset: { type: 'number', least: 0, most: 60, step: 10 },
  },
})
