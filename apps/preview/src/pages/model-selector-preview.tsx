import { DirectionProvider } from 'touchmade/direction'
import { ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import {
  albatross,
  birdModels,
  hebrewModels,
  heron,
  wren,
} from './model-selector-models'

const lateAlbatross = { ...albatross, unavailable: copy.magpieGone }

export function ModelSelectorPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.buttonNote} title={copy.buttonTitle}>
        <SampleCase api={copy.thinkingApi} name={copy.thinkingName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'heron', thinking: 'deep' }}
            models={birdModels}
          />
        </SampleCase>
        <SampleCase api={copy.compactApi} name={copy.compactName} span="half">
          <ModelSelector
            compact
            defaultValue={{ modelId: 'heron', thinking: 'deep' }}
            models={birdModels}
          />
        </SampleCase>
        <SampleCase api={copy.instantApi} name={copy.instantName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'wren', thinking: null }}
            models={birdModels}
          />
        </SampleCase>
        <SampleCase api={copy.goneApi} name={copy.goneName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'albatross', thinking: 'deep' }}
            models={[wren, heron, lateAlbatross]}
          />
        </SampleCase>
        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'heron', thinking: 'quick' }}
            disabled
            models={birdModels}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.listNote} title={copy.listTitle}>
        <SampleCase api={copy.belowApi} name={copy.belowName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'albatross', thinking: 'deepest' }}
            models={[wren, albatross]}
            side="bottom"
          />
        </SampleCase>
        <SampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <ModelSelector
              defaultValue={{ modelId: 'heron', thinking: 'balanced' }}
              labels={copy.hebrewLabels}
              models={hebrewModels}
            />
          </DirectionProvider>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
