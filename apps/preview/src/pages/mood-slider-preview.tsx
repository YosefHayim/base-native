import { DirectionProvider } from 'base-native/direction'
import { MoodSlider } from 'base-native/mood-slider'

import copy from '@/copy/mood-slider.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const sliderWidth = { width: 256 }

export function MoodSliderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.settleNote} title={copy.settleTitle}>
        <SampleCase api={copy.freeApi} name={copy.freeName} span="half">
          <MoodSlider
            defaultValue={64}
            label={copy.freeLabel}
            style={sliderWidth}
          />
        </SampleCase>

        <SampleCase api={copy.stepApi} name={copy.stepName} span="half">
          <MoodSlider
            defaultValue={25}
            label={copy.stepLabel}
            step={25}
            style={sliderWidth}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.wordsApi} name={copy.wordsName} span="half">
          <MoodSlider
            defaultValue={0}
            label={copy.wordsLabel}
            style={sliderWidth}
            words={copy.wordsList}
          />
        </SampleCase>

        <SampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <MoodSlider
            defaultValue={82}
            label={copy.primaryLabel}
            size="sm"
            style={sliderWidth}
            variant="primary"
          />
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <MoodSlider
              defaultValue={75}
              label={copy.rtlLabel}
              style={sliderWidth}
              words={copy.rtlWords}
            />
          </DirectionProvider>
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <MoodSlider
            defaultValue={100}
            label={copy.largeLabel}
            size="lg"
            style={sliderWidth}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
