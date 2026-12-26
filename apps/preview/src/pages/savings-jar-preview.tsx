import { SavingsJar } from 'base-native/savings-jar'

import copy from '@/copy/savings-jar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function SavingsJarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <SavingsJar />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
