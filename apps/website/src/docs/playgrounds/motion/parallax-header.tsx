import { Glass } from 'touchmade/glass'
import { Item, ItemGroup, ItemTitle } from 'touchmade/item'
import { MovingBackground } from 'touchmade/moving-background'
import { ParallaxHeader } from 'touchmade/parallax-header'

import copy from '@/copy/parallax-header.json'

import { createPlayground } from '@/docs/playground-section/playground'

const screenSize = { width: 300, height: 360, borderRadius: 16 }
const wholePicture = { flex: 1 }

export const parallaxHeaderPlayground = createPlayground({
  control: ParallaxHeader,
  apiRows: copy.api,
  otherKitParts: [Glass],
  importsByPath: {
    'touchmade/item': { Item, ItemGroup, ItemTitle },
    'touchmade/moving-background': { MovingBackground },
    'touchmade/parallax-header': { ParallaxHeader },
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
