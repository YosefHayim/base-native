import copy from '@/copy/video-feed.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { FilmFeed } from './video-feed-player'

export function VideoFeedExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <FilmFeed height={460} startsWith="train" />
        </ExampleCase>

        <ExampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <FilmFeed hasControls={false} height={460} startsWith="snow" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
