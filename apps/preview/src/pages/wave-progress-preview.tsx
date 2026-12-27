import { WaveProgress } from 'base-native/wave-progress'

import copy from '@/copy/wave-progress.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function WaveProgressPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.workingApi} name={copy.workingName} span="half">
          <WaveProgress value={62} />
        </SampleCase>
        <SampleCase api={copy.pausedApi} name={copy.pausedName} span="half">
          <WaveProgress paused value={62} />
        </SampleCase>
        <SampleCase api={copy.unknownApi} name={copy.unknownName} span="half">
          <WaveProgress value={null} />
        </SampleCase>
        <SampleCase api={copy.doneApi} name={copy.doneName} span="half">
          <WaveProgress value={100} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sizeNote} title={copy.sizeTitle}>
        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <WaveProgress size="sm" value={45} />
        </SampleCase>
        <SampleCase api={copy.largeApi} name={copy.largeName} span="half">
          <WaveProgress size="lg" value={45} />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
