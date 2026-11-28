import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import { Field, FieldDescription, FieldError, FieldLabel } from './field'

async function rendersTheFieldCopyAndError() {
  const view = await render(
    <Field disabled entrance="none" invalid>
      <FieldLabel>Email</FieldLabel>
      <FieldDescription>We never share it.</FieldDescription>
      <FieldError errors={[{ message: 'Required' }]} />
    </Field>,
  )

  expect(view.getByText('Email')).toBeTruthy()
  expect(view.getByText('We never share it.')).toBeTruthy()
  expect(view.getByRole('alert').props['children']).toBe('Required')
}

describe('Field', function describeField() {
  test('renders the field copy and error', rendersTheFieldCopyAndError)
})
