import { render } from '@testing-library/react-native'
import { describe, expect, test } from 'vitest'

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './form'

async function showsTheFieldError() {
  const view = await render(
    <Form entrance="none">
      <FormField error="Required" name="email">
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormControl>{null}</FormControl>
          <FormDescription>We never share it.</FormDescription>
          <FormMessage />
        </FormItem>
      </FormField>
    </Form>,
  )

  expect(view.getByText('Email')).toBeTruthy()
  expect(view.getByText('We never share it.')).toBeTruthy()
  expect(view.getByRole('alert').props['children']).toBe('Required')
  expect(view.getAllByText('Required')).toHaveLength(2)
}

async function hidesTheMessageWhenThereIsNoError() {
  const view = await render(
    <Form entrance="none">
      <FormField name="email">
        <FormItem>
          <FormLabel>Email</FormLabel>
          <FormMessage />
        </FormItem>
      </FormField>
    </Form>,
  )

  expect(view.queryByText('Required')).toBeNull()
}

describe('Form', function describeForm() {
  test('shows the field error', showsTheFieldError)
  test(
    'hides the message when there is no error',
    hidesTheMessageWhenThereIsNoError,
  )
})
