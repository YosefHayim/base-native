import type { ReactElement, ReactNode } from 'react'
import { describe, expect, test } from 'vitest'

import { ButtonGroup, ButtonGroupText } from '../button-group/button-group'

interface Branch {
  children?: ReactNode
  value?: { partHeight: number }
}

// The file an app owns is a second button beside the one of the package. The
// question mark gives it a module of its own here, as it has in an app.
const APP_COPY = './button.tsx?app-copy'

async function joinsAnAppsOwnButtonInTheGroup() {
  const appFile: typeof import('./button') = await import(APP_COPY)
  const packageFile = await import('./button')
  const AppButton = appFile.Button
  const button = <AppButton key="button" label="Undo" size="sm" />
  const count = '3'
  const text = <ButtonGroupText key="text">{count}</ButtonGroupText>
  const entrance = ButtonGroup({
    children: [button, text],
  }) as ReactElement<Branch>
  const frame = entrance.props.children as ReactElement<Branch>
  const parts = frame.props.children as ReactElement<Branch>[]
  const textCell = parts[1] as ReactElement<Branch>
  const provider = textCell.props.children as ReactElement<Branch>

  expect(AppButton).not.toBe(packageFile.Button)
  expect(provider.props.value?.partHeight).toBe(30)
}

function describeAnAppsOwnButton() {
  test(
    "joins the package's button group like the package's button",
    joinsAnAppsOwnButtonInTheGroup,
  )
}

describe('an app with its own button.tsx', describeAnAppsOwnButton)
