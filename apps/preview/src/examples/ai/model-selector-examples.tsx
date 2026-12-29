import { DirectionProvider } from 'touchmade/direction'
import { ModelSelector } from 'touchmade/model-selector'

import copy from '@/copy/model-selector.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  albatross,
  birdModels,
  hebrewModels,
  heron,
  wren,
} from './model-selector-models'

const lateAlbatross = { ...albatross, unavailable: copy.magpieGone }

export function ModelSelectorExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.buttonNote} title={copy.buttonTitle}>
        <ExampleCase
          api={copy.thinkingApi}
          name={copy.thinkingName}
          span="half"
        >
          <ModelSelector
            defaultValue={{ modelId: 'heron', thinking: 'deep' }}
            models={birdModels}
          />
        </ExampleCase>
        <ExampleCase api={copy.compactApi} name={copy.compactName} span="half">
          <ModelSelector
            compact
            defaultValue={{ modelId: 'heron', thinking: 'deep' }}
            models={birdModels}
          />
        </ExampleCase>
        <ExampleCase api={copy.instantApi} name={copy.instantName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'wren', thinking: null }}
            models={birdModels}
          />
        </ExampleCase>
        <ExampleCase api={copy.goneApi} name={copy.goneName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'albatross', thinking: 'deep' }}
            models={[wren, heron, lateAlbatross]}
          />
        </ExampleCase>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <ModelSelector
            defaultValue={{ modelId: 'heron', thinking: 'quick' }}
            disabled
            models={birdModels}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase api={copy.belowApi} name={copy.belowName} span="half">
          <ModelSelector
            defaultValue={{ modelId: 'albatross', thinking: 'deepest' }}
            models={[wren, albatross]}
            side="bottom"
          />
        </ExampleCase>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <ModelSelector
              defaultValue={{ modelId: 'heron', thinking: 'balanced' }}
              labels={copy.hebrewLabels}
              models={hebrewModels}
            />
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
