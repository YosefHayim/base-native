import { StyleSheet } from 'react-native'
import { PasswordField } from 'touchmade/password-field'

import copy from '@/copy/password-field.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { accountRules } from './password-field-showcase'

export function PasswordFieldExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.currentApi} name={copy.currentName} span="third">
          <PasswordField label={copy.currentLabel} style={styles.field} />
        </ExampleCase>
        <ExampleCase api={copy.newApi} name={copy.newName} span="third">
          <PasswordField
            defaultValue={copy.typed}
            label={copy.passwordLabel}
            purpose="new"
            style={styles.field}
          />
        </ExampleCase>
        <ExampleCase api={copy.rulesApi} name={copy.rulesName} span="third">
          <PasswordField
            defaultValue={copy.typed}
            label={copy.passwordLabel}
            purpose="new"
            rules={accountRules}
            style={styles.field}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  field: {
    width: '100%',
    maxWidth: 260,
  },
})
