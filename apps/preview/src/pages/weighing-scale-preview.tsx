import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import {
  evenReasons,
  longReasons,
  phoneReasons,
} from '@/docs/weighing-scale-example'

export function WeighingScalePreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.levelNote} title={copy.levelTitle}>
        <SampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <WeighingScale
            defaultWeights={evenReasons}
            endLabel={copy.evenEnd}
            formatWeight={writeGrams}
            label={copy.evenName}
            startLabel={copy.evenStart}
          />
        </SampleCase>

        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <WeighingScale
            endLabel={copy.emptyEnd}
            label={copy.emptyName}
            startLabel={copy.emptyStart}
            weights={[]}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <WeighingScale
            defaultWeights={longReasons}
            endLabel={copy.longEnd}
            label={copy.longName}
            startLabel={copy.longStart}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <WeighingScale
            defaultWeights={phoneReasons}
            disabled
            endLabel={copy.playgroundEnd}
            label={copy.disabledName}
            startLabel={copy.playgroundStart}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeGrams(weight: number) {
  return `${weight} g`
}
