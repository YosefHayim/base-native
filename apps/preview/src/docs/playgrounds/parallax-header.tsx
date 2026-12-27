import { Item, ItemGroup, ItemTitle } from 'base-native/item'
import { MovingBackground } from 'base-native/moving-background'
import { ParallaxHeader } from 'base-native/parallax-header'

import copy from '@/copy/parallax-header.json'

import { createPlayground } from '../playground-section/playground'

const screenSize = { width: 300, height: 360, borderRadius: 16 }
const wholePicture = { flex: 1 }

export const parallaxHeaderPlayground = createPlayground({
  control: ParallaxHeader,
  apiRows: copy.api,
  importsByPath: {
    'base-native/item': { Item, ItemGroup, ItemTitle },
    'base-native/moving-background': { MovingBackground },
    'base-native/parallax-header': { ParallaxHeader },
  },
  start: (
    <ParallaxHeader
      description={copy.showcaseLine}
      height={220}
      picture={
        <MovingBackground
          color="#0f766e"
          style={wholePicture}
          variant="lines"
        />
      }
      style={screenSize}
      title={copy.showcaseTitle}
    >
      <ItemGroup>
        <Item>
          <ItemTitle>{copy.showcaseParts[0]?.title}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.showcaseParts[1]?.title}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.showcaseParts[2]?.title}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.showcaseParts[3]?.title}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.lowTitle}</ItemTitle>
        </Item>
        <Item>
          <ItemTitle>{copy.sampleTitle}</ItemTitle>
        </Item>
      </ItemGroup>
    </ParallaxHeader>
  ),
  leavesOut: ['leading', 'trailing', 'parallax'],
  kinds: {
    height: { type: 'number', least: 140, most: 300, step: 20 },
    topInset: { type: 'number', least: 0, most: 60, step: 10 },
  },
})
