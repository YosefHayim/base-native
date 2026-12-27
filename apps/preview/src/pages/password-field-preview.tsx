import { PasswordField } from 'base-native/password-field'
import { StyleSheet } from 'react-native'

import copy from '@/copy/password-field.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { accountRules } from './password-field-showcase'

export function PasswordFieldPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.currentApi} name={copy.currentName} span="third">
          <PasswordField label={copy.currentLabel} style={looks.field} />
        </SampleCase>
        <SampleCase api={copy.newApi} name={copy.newName} span="third">
          <PasswordField
            defaultValue={copy.typed}
            label={copy.passwordLabel}
            purpose="new"
            style={looks.field}
          />
        </SampleCase>
        <SampleCase api={copy.rulesApi} name={copy.rulesName} span="third">
          <PasswordField
            defaultValue={copy.typed}
            label={copy.passwordLabel}
            purpose="new"
            rules={accountRules}
            style={looks.field}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  field: {
    width: '100%',
    maxWidth: 260,
  },
})
