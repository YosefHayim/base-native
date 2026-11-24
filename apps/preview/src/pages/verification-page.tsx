import copy from '@/copy/verification.json'
import { ComponentPage } from '@/docs/component-page'
import { VerificationPreview } from '@/pages/verification-preview'

export function VerificationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/verification"
      title={copy.title}
    >
      <VerificationPreview />
    </ComponentPage>
  )
}
