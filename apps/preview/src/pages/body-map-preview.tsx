import { BodyMap, type BodyMapValue } from 'base-native/body-map'

import copy from '@/copy/body-map.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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

export function BodyMapPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.levelsNote} title={copy.levelsTitle}>
        <SampleCase api={copy.trainedApi} name={copy.trainedName} span="half">
          <BodyMap
            defaultSide="back"
            defaultValue={PULL_DAY}
            label={copy.trainedLabel}
            levels={1}
            size="sm"
          />
        </SampleCase>

        <SampleCase api={copy.threeApi} name={copy.threeName} span="half">
          <BodyMap
            defaultValue={AFTER_THE_RACE}
            label={copy.threeLabel}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.readApi} name={copy.readName} span="half">
          <BodyMap
            defaultValue={REPORT}
            disabled
            label={copy.readLabel}
            size="sm"
          />
        </SampleCase>

        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <BodyMap
            areaLabels={copy.wordsAreas}
            defaultValue={KNEE_PAIN}
            label={copy.wordsLabel}
            leftLabel={copy.wordsLeft}
            levelLabels={copy.wordsLevels}
            rightLabel={copy.wordsRight}
            showBackLabel={copy.wordsBack}
            showFrontLabel={copy.wordsFront}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
