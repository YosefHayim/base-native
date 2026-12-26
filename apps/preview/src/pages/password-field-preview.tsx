import { PasswordField } from 'base-native/password-field'

import copy from '@/copy/password-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PasswordFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.exampleApi} name={copy.exampleName} span="half">
          <PasswordField />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
