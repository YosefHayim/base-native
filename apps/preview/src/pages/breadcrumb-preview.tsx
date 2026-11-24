import { Avatar, AvatarFallback } from 'base-native/avatar'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'base-native/breadcrumb'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { theme } from 'base-native/theme'
import type { ReactElement } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/breadcrumb.json'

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
  look?: 'text' | 'line' | 'button'
}

function PathTrail({ look = 'text' }: PathTrailProps) {
  return (
    <Breadcrumb look={look}>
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
        <Avatar size="sm">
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
  divider?: 'chevron' | 'slash'
}

function AccountTrail({ divider = 'chevron' }: AccountTrailProps) {
  const choices = accountChoices.map(showAccountChoice)

  return (
    <Breadcrumb divider={divider}>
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
          <DropdownMenu>
            <DropdownMenuTrigger style={looks.accountTrigger}>
              <View
                accessibilityElementsHidden={true}
                accessible={false}
                importantForAccessibility="no-hide-descendants"
              >
                <Avatar size="sm">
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
  id: string
  kind: 'path'
  look: 'text' | 'line' | 'button'
}

interface AccountPreview {
  id: string
  divider: 'chevron' | 'slash'
  kind: 'account'
}

type PreviewSample = PathPreview | AccountPreview

const previewSamples: readonly PreviewSample[] = [
  { id: 'text', kind: 'path', look: 'text' },
  { id: 'line', kind: 'path', look: 'line' },
  { id: 'button', kind: 'path', look: 'button' },
  { id: 'account-chevron', divider: 'chevron', kind: 'account' },
  { id: 'account-slash', divider: 'slash', kind: 'account' },
]

function showPreviewSample(sample: PreviewSample): ReactElement {
  switch (sample.kind) {
    case 'path':
      return <PathTrail key={sample.id} look={sample.look} />

    case 'account':
      return <AccountTrail key={sample.id} divider={sample.divider} />
  }
}

export function BreadcrumbPreview() {
  const trails = previewSamples.map(showPreviewSample)

  return <View style={looks.stack}>{trails}</View>
}

const looks = StyleSheet.create({
  accountTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  accountName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
  },
  stack: {
    alignSelf: 'stretch',
    gap: theme.dialogGap,
  },
})
