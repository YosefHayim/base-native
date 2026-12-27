import { DeleteAccountScreen } from 'base-native/delete-account-screen'
import type { ComponentProps } from 'react'

import copy from '@/copy/delete-account-screen.json'
import { exampleApp } from '@/docs/example-app'
import type { ScreenStep } from '@/docs/played-screen'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

const chooseReason: ScreenStep[] = [{ press: copy.tooManyEmails }]
const pressOnce: ScreenStep[] = [{ press: 'Hold to delete' }]

const pressTwice: ScreenStep[] = [
  { press: 'Hold to delete' },
  { press: 'Press again to delete' },
]

const refuseDelete = exampleApp.saysNo({ message: copy.problem })

export function DeleteAccountScreenPreview() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.reasonLine}
        name={copy.states.reason}
        steps={chooseReason}
      >
        <ExampleDeleteAccount onDelete={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.pressedLine}
        name={copy.states.pressed}
        steps={pressOnce}
      >
        <ExampleDeleteAccount onDelete={exampleApp.saysYes} />
      </ScreenState>
      <ScreenState
        line={copy.states.refusedLine}
        name={copy.states.refused}
        steps={pressTwice}
      >
        <ExampleDeleteAccount onDelete={refuseDelete} />
      </ScreenState>
      <ScreenState
        line={copy.states.deletedLine}
        name={copy.states.deleted}
        steps={pressTwice}
      >
        <ExampleDeleteAccount onDelete={exampleApp.saysYes} />
      </ScreenState>
    </ScreenStates>
  )
}

const goneOn = new Date(copy.goneOn)

const reasons = [
  {
    id: 'emails',
    label: copy.tooManyEmails,
    instead: {
      label: copy.lessEmails,
      onPress: exampleApp.opensAnotherScreen,
    },
  },
  ...copy.otherReasons,
]

type ExampleDeleteAccountProps = Pick<
  ComponentProps<typeof DeleteAccountScreen>,
  'onDelete' | 'onDone'
>

export function ExampleDeleteAccount({
  onDelete,
  onDone = exampleApp.opensAnotherScreen,
}: ExampleDeleteAccountProps) {
  return (
    <DeleteAccountScreen
      goneOn={goneOn}
      locale="en-GB"
      losses={copy.losses}
      reasons={reasons}
      onBack={exampleApp.opensAnotherScreen}
      onDelete={onDelete}
      onDone={onDone}
      onExport={exampleApp.opensAnotherScreen}
    />
  )
}
