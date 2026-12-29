import { WaveProgress } from 'touchmade/wave-progress'

import copy from '@/copy/wave-progress.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function WaveProgressExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.workingApi} name={copy.workingName} span="half">
          <WaveProgress value={62} />
        </ExampleCase>
        <ExampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <WaveProgress paused value={62} />
        </ExampleCase>
        <ExampleCase api={copy.unknownApi} name={copy.unknownName} span="half">
          <WaveProgress value={null} />
        </ExampleCase>
        <ExampleCase api={copy.doneApi} name={copy.doneName} span="half">
          <WaveProgress value={100} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <WaveProgress size="sm" value={45} />
        </ExampleCase>
        <ExampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <WaveProgress size="lg" value={45} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
