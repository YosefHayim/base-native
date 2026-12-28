import { VideoTrimmer } from 'touchmade/video-trimmer'

import copy from '@/copy/video-trimmer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import {
  BEST_PART,
  drawFilmFrame,
  FILM_SECONDS,
  useStandInPlayer,
} from './video-trimmer-film'

export function VideoTrimmerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.lengthNote} title={copy.lengthTitle}>
        <SampleCase api={copy.mostApi} name={copy.mostName} span="half">
          <FilmTrimmer maxLength={6} />
        </SampleCase>

        <SampleCase api={copy.leastApi} name={copy.leastName} span="half">
          <FilmTrimmer minLength={5} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.waitingApi} name={copy.waitingName} span="half">
          <VideoTrimmer duration={0} label={copy.sampleLabel} />
        </SampleCase>

        <SampleCase api={copy.lockedApi} name={copy.lockedName} span="half">
          <VideoTrimmer
            defaultValue={BEST_PART}
            disabled
            duration={FILM_SECONDS}
            label={copy.sampleLabel}
            renderFrame={drawFilmFrame}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

interface FilmTrimmerProps {
  minLength?: number
  maxLength?: number
}

function FilmTrimmer({ minLength = 1, maxLength = 24 }: FilmTrimmerProps) {
  const { position, setPosition, isPlaying, setIsPlaying } = useStandInPlayer(
    FIRST_PART.start,
  )

  return (
    <VideoTrimmer
      defaultValue={FIRST_PART}
      duration={FILM_SECONDS}
      frameRate={24}
      label={copy.sampleLabel}
      maxLength={maxLength}
      minLength={minLength}
      onPlayingChange={setIsPlaying}
      onPositionChange={setPosition}
      playing={isPlaying}
      position={position}
      renderFrame={drawFilmFrame}
    />
  )
}

const FIRST_PART = { start: 8, end: 14 }
