import { LegalScreen, type LegalPage } from 'base-native/marketing-legal-pages'
import copy from '@/copy/marketing-legal-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface LegalSample {
  api: string
  name: string
  page: LegalPage
}

const LEGAL_SAMPLES: readonly LegalSample[] = [
  { api: copy.privacyApi, name: copy.privacyName, page: 'privacy' },
  { api: copy.termsApi, name: copy.termsName, page: 'terms' },
  { api: copy.cookiesApi, name: copy.cookiesName, page: 'cookies' },
  { api: copy.refundsApi, name: copy.refundsName, page: 'refunds' },
  {
    api: copy.accessibilityApi,
    name: copy.accessibilityName,
    page: 'accessibility',
  },
]

function showLegalSample(sample: LegalSample) {
  return (
    <SampleCase
      key={sample.page}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <LegalScreen copy={copy} entrance="none" page={sample.page} />
    </SampleCase>
  )
}

export function MarketingLegalPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {LEGAL_SAMPLES.map(showLegalSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
