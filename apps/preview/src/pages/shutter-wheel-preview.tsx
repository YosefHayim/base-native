import { DirectionProvider } from 'touchmade/direction'
import { ShutterWheel } from 'touchmade/shutter-wheel'

import copy from '@/copy/shutter-wheel.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function ShutterWheelPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <ShutterWheel
            defaultValue={10}
            label={copy.smallLabel}
            max={30}
            min={2}
            size="sm"
            unit={copy.smallUnit}
          />
        </SampleCase>

        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <ShutterWheel
            defaultValue={6}
            label={copy.largeLabel}
            max={20}
            size="lg"
            unit={copy.largeUnit}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.valueNote} title={copy.valueTitle}>
        <SampleCase api={copy.formatApi} name={copy.formatName} span="half">
          <ShutterWheel
            defaultValue={90}
            format={writeClock}
            label={copy.formatLabel}
            max={600}
            min={15}
            step={15}
          />
        </SampleCase>

        <SampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <ShutterWheel
            defaultValue={8250}
            label={copy.wideLabel}
            max={24000}
            min={250}
            step={250}
            unit={copy.wideUnit}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <ShutterWheel
            defaultValue={8}
            label={copy.ownLabel}
            max={15}
            unit={copy.ownUnit}
          />
        </SampleCase>

        <SampleCase api={copy.runningApi} name={copy.runningName} span="half">
          <ShutterWheel
            defaultRunning
            defaultValue={9}
            label={copy.runningLabel}
            max={20}
            progress={0.4}
            runningText={copy.runningText}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <ShutterWheel
            defaultValue={40}
            disabled
            label={copy.disabledLabel}
            max={120}
            min={10}
            step={10}
            unit={copy.disabledUnit}
          />
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeClock(allSeconds: number) {
  const minutes = Math.floor(allSeconds / 60)
  const seconds = String(allSeconds % 60)

  return `${minutes}:${seconds.padStart(2, '0')}`
}
