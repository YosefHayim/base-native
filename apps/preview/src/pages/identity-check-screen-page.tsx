import copy from '@/copy/identity-check-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { IdentityCheckExample } from '@/docs/identity-check-example'
import { identityCheckScreenPlayground } from '@/docs/playgrounds/identity-check-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { IdentityCheckScreenPreview } from './identity-check-screen-preview'

export function IdentityCheckScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={identityCheckScreenPlayground}
      previewPath="/preview/identity-check-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('IdentityCheckWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
        installStep: copy.hideStep,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <IdentityCheckExample cutsFirstPicture={true} />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <IdentityCheckScreenPreview />
    </ComponentPage>
  )
}
