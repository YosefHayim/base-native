import { Badge, type BadgeVariant } from 'touchmade/badge'
import copy from '@/copy/badge.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface BadgeCase {
  api: string
  id: string
  label: string
  variant: BadgeVariant
}

const BADGE_CASES: readonly BadgeCase[] = [
  {
    api: copy.defaultApi,
    id: 'default',
    label: copy.defaultLabel,
    variant: 'primary',
  },
  {
    api: copy.secondaryApi,
    id: 'secondary',
    label: copy.secondaryLabel,
    variant: 'secondary',
  },
  {
    api: copy.destructiveApi,
    id: 'destructive',
    label: copy.destructiveLabel,
    variant: 'destructive',
  },
  {
    api: copy.outlineApi,
    id: 'outline',
    label: copy.outlineLabel,
    variant: 'outline',
  },
  {
    api: copy.ghostApi,
    id: 'ghost',
    label: copy.ghostLabel,
    variant: 'ghost',
  },
  {
    api: copy.linkApi,
    id: 'link',
    label: copy.linkLabel,
    variant: 'link',
  },
]

function showBadgeCase(badgeCase: BadgeCase) {
  return (
    <ExampleCase
      key={badgeCase.id}
      api={badgeCase.api}
      name={badgeCase.label}
      span="third"
    >
      <Badge entrance="none" variant={badgeCase.variant}>
        {badgeCase.label}
      </Badge>
    </ExampleCase>
  )
}

export function BadgeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.looksNote} title={copy.looksTitle}>
        {BADGE_CASES.map(showBadgeCase)}
      </ExampleGroup>
    </ExampleBoard>
  )
}
