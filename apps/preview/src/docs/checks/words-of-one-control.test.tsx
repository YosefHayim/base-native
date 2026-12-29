import type { ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Breadcrumb } from 'touchmade/breadcrumb'
import { IndexBar } from 'touchmade/index-bar'
import { PlayButton } from 'touchmade/play-button'
import { Stepper } from 'touchmade/stepper'
import { Tag } from 'touchmade/tag'
import { TapeMeasure } from 'touchmade/tape-measure'
import { VideoPlayer } from 'touchmade/video-player'
import { describe, expect, test } from 'vitest'

const OWN_WORD = 'My own word'

function sayOwnWord() {
  return OWN_WORD
}

function doNothing() {}

const controls: Record<string, ReactElement> = {
  breadcrumb: (
    <Breadcrumb
      crumbs={[
        { id: 'home', label: 'Home' },
        { id: 'oak', label: 'Oak' },
      ]}
      words={{ breadcrumb: OWN_WORD }}
    />
  ),
  'index bar': (
    <IndexBar groups={[]} layout="rail" words={{ letters: OWN_WORD }} />
  ),
  'play button': <PlayButton onPress={doNothing} words={{ play: OWN_WORD }} />,
  stepper: <Stepper words={{ increase: OWN_WORD }} />,
  tag: (
    <Tag label="Oak" onRemove={doNothing} words={{ removeTag: sayOwnWord }} />
  ),
  'tape measure': <TapeMeasure words={{ length: OWN_WORD }} />,
  'video player': <VideoPlayer videoUrl="" words={{ mute: OWN_WORD }} />,
}

describe('one control takes its own words', function describeOwnWords() {
  test.each(Object.keys(controls))(
    'the %s says a changed word',
    function saysChangedWord(name) {
      expect(renderToStaticMarkup(controls[name])).toContain(OWN_WORD)
    },
  )
})
