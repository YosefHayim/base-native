import { DirectionProvider } from 'touchmade/direction'
import { MoodSlider } from 'touchmade/mood-slider'

import copy from '@/copy/mood-slider.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const sliderWidth = { width: 256 }

export function MoodSliderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.settleNote} title={copy.settleTitle}>
        <ExampleCase api={copy.freeApi} name={copy.freeName} span="half">
          <MoodSlider
            defaultValue={64}
            label={copy.freeLabel}
            style={sliderWidth}
          />
        </ExampleCase>

        <ExampleCase api={copy.stepApi} name={copy.stepName} span="half">
          <MoodSlider
            defaultValue={25}
            label={copy.stepLabel}
            step={25}
            style={sliderWidth}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <MoodSlider
            defaultValue={0}
            label={copy.wordsLabel}
            style={sliderWidth}
            words={copy.wordsList}
          />
        </ExampleCase>

        <ExampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <MoodSlider
            defaultValue={82}
            label={copy.primaryLabel}
            size="sm"
            style={sliderWidth}
            variant="primary"
          />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <MoodSlider
              defaultValue={75}
              label={copy.rtlLabel}
              style={sliderWidth}
              words={copy.rtlWords}
            />
          </DirectionProvider>
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <MoodSlider
            defaultValue={100}
            label={copy.largeLabel}
            size="lg"
            style={sliderWidth}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
