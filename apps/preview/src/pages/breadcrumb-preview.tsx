import { Avatar, AvatarFallback } from 'base-native/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'base-native/breadcrumb'
import { design } from 'base-native/design'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import copy from '@/copy/breadcrumb.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface AccountChoice {
  id: string
  initials: string
  name: string
}

const northwindAccount: AccountChoice = {
  id: 'northwind',
  initials: copy.northwindInitials,
  name: copy.northwind,
}

const harborAccount: AccountChoice = {
  id: 'harbor',
  initials: copy.harborInitials,
  name: copy.harbor,
}

const accountChoices: readonly AccountChoice[] = [
  northwindAccount,
  harborAccount,
]

function PathSteps() {
  return (
    <BreadcrumbList>
      <BreadcrumbItem>
        <BreadcrumbLink>{copy.home}</BreadcrumbLink>
      </BreadcrumbItem>

      <BreadcrumbSeparator />

      <BreadcrumbItem>
        <BreadcrumbLink>{copy.components}</BreadcrumbLink>
      </BreadcrumbItem>

      <BreadcrumbSeparator />

      <BreadcrumbItem>
        <BreadcrumbPage>{copy.current}</BreadcrumbPage>
      </BreadcrumbItem>
    </BreadcrumbList>
  )
}

interface PathTrailProps {
  look: 'text' | 'line' | 'button'
}

function PathTrail({ look }: PathTrailProps) {
  return (
    <Breadcrumb entrance="none" variant={look}>
      <PathSteps />
    </Breadcrumb>
  )
}

interface AccountMenuChoiceProps {
  account: AccountChoice
}

function AccountMenuChoice({ account }: AccountMenuChoiceProps) {
  return (
    <DropdownMenuItem>
      <View
        accessibilityElementsHidden={true}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Avatar entrance="none" size="sm">
          <AvatarFallback>{account.initials}</AvatarFallback>
        </Avatar>
      </View>

      {account.name}
    </DropdownMenuItem>
  )
}

function showAccountChoice(account: AccountChoice) {
  return <AccountMenuChoice key={account.id} account={account} />
}

interface AccountTrailProps {
  divider: 'chevron' | 'slash'
}

function AccountTrail({ divider }: AccountTrailProps) {
  const choices = accountChoices.map(showAccountChoice)

  return (
    <Breadcrumb divider={divider} entrance="none">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink>{copy.home}</BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator />

        <BreadcrumbItem>
          <BreadcrumbLink>{copy.components}</BreadcrumbLink>
        </BreadcrumbItem>

        <BreadcrumbSeparator />

        <BreadcrumbItem>
          <DropdownMenu entrance="none">
            <DropdownMenuTrigger style={looks.accountTrigger}>
              <View
                accessibilityElementsHidden={true}
                accessible={false}
                importantForAccessibility="no-hide-descendants"
              >
                <Avatar entrance="none" size="sm">
                  <AvatarFallback>{northwindAccount.initials}</AvatarFallback>
                </Avatar>
              </View>

              <Text style={looks.accountName}>{northwindAccount.name}</Text>
            </DropdownMenuTrigger>

            <DropdownMenuContent>{choices}</DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

interface PathPreview {
  api: string
  id: string
  kind: 'path'
  look: 'text' | 'line' | 'button'
  name: string
}

interface AccountPreview {
  api: string
  divider: 'chevron' | 'slash'
  id: string
  kind: 'account'
  name: string
}

type PreviewSample = PathPreview | AccountPreview

const BREADCRUMB_CASES: readonly PreviewSample[] = [
  {
    api: copy.plainApi,
    id: 'plain',
    kind: 'path',
    look: 'text',
    name: copy.plainName,
  },
  {
    api: copy.lineApi,
    id: 'line',
    kind: 'path',
    look: 'line',
    name: copy.lineName,
  },
  {
    api: copy.buttonApi,
    id: 'button',
    kind: 'path',
    look: 'button',
    name: copy.buttonName,
  },
  {
    api: copy.chevronApi,
    divider: 'chevron',
    id: 'chevron',
    kind: 'account',
    name: copy.chevronName,
  },
  {
    api: copy.slashApi,
    divider: 'slash',
    id: 'slash',
    kind: 'account',
    name: copy.slashName,
  },
]

function showTrail(sample: PreviewSample): ReactElement {
  switch (sample.kind) {
    case 'path':
      return <PathTrail look={sample.look} />

    case 'account':
      return <AccountTrail divider={sample.divider} />
  }
}

function showPreviewSample(sample: PreviewSample): ReactElement {
  const trail = showTrail(sample)

  return (
    <SampleCase api={sample.api} key={sample.id} name={sample.name} span="full">
      {trail}
    </SampleCase>
  )
}

export function BreadcrumbPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.trailsNote} title={copy.trailsTitle}>
        {BREADCRUMB_CASES.map(showPreviewSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  accountTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.actionGap,
  },
  accountName: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
