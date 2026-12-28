import copy from '@/copy/video-feed.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { FilmFeed } from './video-feed-player'

export function VideoFeedPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <FilmFeed height={460} startsWith="train" />
        </SampleCase>

        <SampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <FilmFeed hasControls={false} height={460} startsWith="snow" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
