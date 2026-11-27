import {
  type MarketingErrorLink,
  MarketingErrorPages,
  type MarketingErrorVariant,
} from 'base-native/marketing-error-pages'

import copy from '@/copy/marketing-error-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ErrorCase {
  api: string
  name: string
  variant: MarketingErrorVariant
}

interface ErrorGroup {
  cases: readonly ErrorCase[]
  note: string
  title: string
}

const noSublinks: readonly string[] = []

const links: readonly MarketingErrorLink[] = [
  { name: copy.desk, sublinks: noSublinks },
  { name: copy.people, sublinks: noSublinks },
  { name: copy.billing, sublinks: noSublinks },
]

const groups: readonly ErrorGroup[] = [
  {
    cases: [
      {
        api: copy.notFoundCaseApi,
        name: copy.notFoundCaseName,
        variant: 'notFound',
      },
      {
        api: copy.searchCaseApi,
        name: copy.searchCaseName,
        variant: 'search',
      },
      {
        api: copy.forbiddenCaseApi,
        name: copy.forbiddenCaseName,
        variant: 'forbidden',
      },
    ],
    note: copy.basicGroupNote,
    title: copy.basicGroupTitle,
  },
  {
    cases: [
      {
        api: copy.serverCaseApi,
        name: copy.serverCaseName,
        variant: 'serverError',
      },
      {
        api: copy.maintenanceCaseApi,
        name: copy.maintenanceCaseName,
        variant: 'maintenance',
      },
      {
        api: copy.offlineCaseApi,
        name: copy.offlineCaseName,
        variant: 'offline',
      },
      {
        api: copy.expiredCaseApi,
        name: copy.expiredCaseName,
        variant: 'expired',
      },
      {
        api: copy.rateCaseApi,
        name: copy.rateCaseName,
        variant: 'rateLimited',
      },
    ],
    note: copy.serviceGroupNote,
    title: copy.serviceGroupTitle,
  },
  {
    cases: [
      {
        api: copy.paymentCaseApi,
        name: copy.paymentCaseName,
        variant: 'paymentFailed',
      },
      {
        api: copy.unknownCaseApi,
        name: copy.unknownCaseName,
        variant: 'unknown',
      },
    ],
    note: copy.accountGroupNote,
    title: copy.accountGroupTitle,
  },
]

function showErrorCase(errorCase: ErrorCase) {
  return (
    <SampleCase
      api={errorCase.api}
      key={errorCase.variant}
      name={errorCase.name}
      span="full"
    >
      <MarketingErrorPages
        entrance="none"
        links={links}
        variant={errorCase.variant}
        words={copy}
      />
    </SampleCase>
  )
}

function showErrorGroup(group: ErrorGroup) {
  return (
    <SampleGroup key={group.title} note={group.note} title={group.title}>
      {group.cases.map(showErrorCase)}
    </SampleGroup>
  )
}

export function MarketingErrorPagesPreview() {
  return <SampleBoard>{groups.map(showErrorGroup)}</SampleBoard>
}
