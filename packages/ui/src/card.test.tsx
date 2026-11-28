import { render } from '@testing-library/react-native'
import { Text } from 'react-native'
import { describe, expect, test } from 'vitest'

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './card'

async function showsItsParts() {
  const view = await render(
    <Card>
      <CardHeader>
        <CardTitle>Invoice</CardTitle>
        <CardDescription>October 2026</CardDescription>
      </CardHeader>
      <CardContent>
        <Text>Amount due: $40</Text>
      </CardContent>
      <CardFooter>
        <Text>Paid</Text>
      </CardFooter>
    </Card>,
  )

  expect(view.getByText('Invoice')).toBeTruthy()
  expect(view.getByText('October 2026')).toBeTruthy()
  expect(view.getByText('Amount due: $40')).toBeTruthy()
  expect(view.getByText('Paid')).toBeTruthy()
}

describe('Card', function describeCard() {
  test('shows its parts', showsItsParts)
})
