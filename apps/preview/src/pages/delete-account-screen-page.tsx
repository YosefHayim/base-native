import { useState } from 'react'

import copy from '@/copy/delete-account-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { exampleApp } from '@/docs/example-app'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/delete-account-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import {
  DeleteAccountScreenPreview,
  ExampleDeleteAccount,
} from './delete-account-screen-preview'

export function DeleteAccountScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={deleteAccountScreenPlayground}
      previewPath="/preview/delete-account-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('DeleteAccountWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <DeletableAccount />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <DeleteAccountScreenPreview />
    </ComponentPage>
  )
}

// Closing the last page brings the account back, so the next person can try it.
function DeletableAccount() {
  const [visitNumber, setVisitNumber] = useState(1)

  function startAgain() {
    setVisitNumber(visitNumber + 1)
  }

  return (
    <ExampleDeleteAccount
      key={visitNumber}
      onDelete={exampleApp.saysYes}
      onDone={startAgain}
    />
  )
}
