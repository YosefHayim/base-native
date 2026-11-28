import { fireEvent, render } from '@testing-library/react-native'
import { describe, expect, test, vi } from 'vitest'

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './breadcrumb'

async function namesTheCurrentPage() {
  const view = await render(
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>Docs</BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem>
          <BreadcrumbPage>Button</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>,
  )

  expect(view.getByLabelText('breadcrumb')).toBeTruthy()
  expect(view.getByText('Button')).toBeTruthy()
}

async function callsThePressedLink() {
  const onPress = vi.fn()
  const view = await render(
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink onPress={onPress}>Docs</BreadcrumbLink>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>,
  )

  await fireEvent.press(view.getByText('Docs'))

  expect(onPress).toHaveBeenCalledTimes(1)
}

describe('Breadcrumb', function describeBreadcrumb() {
  test('names the current page', namesTheCurrentPage)
  test('calls the pressed link', callsThePressedLink)
})
