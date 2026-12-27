import { VideoFeed } from 'base-native/video-feed'

import copy from '@/copy/video-feed.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { drawFilm, FILM_CLIPS, FilmFeed } from './video-feed-player'

export function VideoFeedPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.partsNote} title={copy.partsTitle}>
        <SampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <FilmFeed height={460} playing={false} />
        </SampleCase>

        <SampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <VideoFeed
            arrows={false}
            clips={FILM_CLIPS}
            defaultValue="snow"
            height={460}
            label={copy.sampleLabel}
            renderClip={drawFilm}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
