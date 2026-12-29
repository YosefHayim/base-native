import { DirectionProvider } from 'touchmade/direction'
import { ShutterWheel } from 'touchmade/shutter-wheel'

import copy from '@/copy/shutter-wheel.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function ShutterWheelExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <ShutterWheel
            defaultValue={10}
            label={copy.smallLabel}
            max={30}
            min={2}
            size="sm"
            unit={copy.smallUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <ShutterWheel
            defaultValue={6}
            label={copy.largeLabel}
            max={20}
            size="lg"
            unit={copy.largeUnit}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.valueNote} title={copy.valueTitle}>
        <ExampleCase api={copy.formatApi} name={copy.formatName} span="half">
          <ShutterWheel
            defaultValue={90}
            format={writeClock}
            label={copy.formatLabel}
            max={600}
            min={15}
            step={15}
          />
        </ExampleCase>

        <ExampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <ShutterWheel
            defaultValue={8250}
            label={copy.wideLabel}
            max={24000}
            min={250}
            step={250}
            unit={copy.wideUnit}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <ShutterWheel
            defaultValue={8}
            label={copy.ownLabel}
            max={15}
            unit={copy.ownUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.runningApi} name={copy.runningName} span="half">
          <ShutterWheel
            defaultRunning
            defaultValue={9}
            label={copy.runningLabel}
            max={20}
            progress={0.4}
            runningText={copy.runningText}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <ShutterWheel
            defaultValue={40}
            disabled
            label={copy.disabledLabel}
            max={120}
            min={10}
            step={10}
            unit={copy.disabledUnit}
          />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <DirectionProvider direction="rtl" entrance="none">
            <ShutterWheel
              defaultValue={25}
              label={copy.rtlLabel}
              max={90}
              min={5}
              startLabel={copy.rtlStart}
              step={5}
              stopLabel={copy.rtlStop}
              unit={copy.rtlUnit}
            />
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeClock(allSeconds: number) {
  const minutes = Math.floor(allSeconds / 60)
  const seconds = String(allSeconds % 60)

  return `${minutes}:${seconds.padStart(2, '0')}`
}
