import copy from '@/copy/privacy-choices-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { privacyChoicesScreenPlayground } from '@/docs/playgrounds/privacy-choices-screen'
import { describeWords } from '@/docs/screen-words'
import { PrivacyChoicesScreenPreview } from '@/pages/privacy-choices-screen-preview'
import { PrivacyChoicesScreenShowcase } from '@/pages/privacy-choices-screen-showcase'

export function PrivacyChoicesScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={privacyChoicesScreenPlayground}
      previewPath="/preview/privacy-choices-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('PrivacyChoicesWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PrivacyChoicesScreenShowcase />}
      title={copy.title}
    >
      <PrivacyChoicesScreenPreview />
    </ComponentPage>
  )
}
