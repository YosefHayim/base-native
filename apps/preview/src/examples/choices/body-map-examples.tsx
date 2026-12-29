import { BodyMap, type BodyMapValue } from 'touchmade/body-map'

import copy from '@/copy/body-map.json'
import { LateCardPicture } from '@/docs/card-pictures/late-card-picture'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const PULL_DAY: BodyMapValue = {
  'upper-back': 1,
  'left-upper-arm': 1,
  'right-upper-arm': 1,
  'left-forearm': 1,
  'right-forearm': 1,
}

const AFTER_THE_RACE: BodyMapValue = {
  'left-thigh': 2,
  'right-thigh': 3,
  'left-shin': 1,
  'right-shin': 1,
  'right-foot': 2,
}

const REPORT: BodyMapValue = {
  neck: 2,
  'left-shoulder': 3,
  'left-upper-arm': 1,
}

const KNEE_PAIN: BodyMapValue = { 'left-knee': 2 }

const PORTUGUESE_AREAS: Partial<Record<string, string>> = copy.wordsAreas

function writeAreaName(areaId: string): string {
  return PORTUGUESE_AREAS[areaId] ?? areaId
}

// One drawing is 0.4 MB of the page, so each waits until somebody comes near.
const SMALL_MAP_HEIGHT = 368

export function BodyMapExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.levelsNote} title={copy.levelsTitle}>
        <ExampleCase api={copy.trainedApi} name={copy.trainedName} span="half">
          <LateCardPicture height={SMALL_MAP_HEIGHT}>
            <BodyMap
              defaultSide="back"
              defaultValue={PULL_DAY}
              label={copy.trainedLabel}
              levels={1}
              size="sm"
            />
          </LateCardPicture>
        </ExampleCase>

        <ExampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <LateCardPicture height={SMALL_MAP_HEIGHT}>
            <BodyMap
              defaultValue={AFTER_THE_RACE}
              label={copy.threeLabel}
              size="sm"
            />
          </LateCardPicture>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.readApi} name={copy.readName} span="half">
          <LateCardPicture height={SMALL_MAP_HEIGHT}>
            <BodyMap
              defaultValue={REPORT}
              disabled
              label={copy.readLabel}
              size="sm"
            />
          </LateCardPicture>
        </ExampleCase>

        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <LateCardPicture height={SMALL_MAP_HEIGHT}>
            <BodyMap
              defaultValue={KNEE_PAIN}
              label={copy.wordsLabel}
              words={{
                areaName: writeAreaName,
                leftLetter: copy.wordsLeft,
                rightLetter: copy.wordsRight,
                showBack: copy.wordsBack,
                showFront: copy.wordsFront,
              }}
              levelLabels={copy.wordsLevels}
              size="sm"
            />
          </LateCardPicture>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
