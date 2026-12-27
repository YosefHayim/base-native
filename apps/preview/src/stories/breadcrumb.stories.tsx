import type { Meta, StoryObj } from '@storybook/react-native'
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
import { StyleSheet, Text, View } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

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

function BreadcrumbStory() {
  return (
    <Breadcrumb>
      <PathSteps />
    </Breadcrumb>
  )
}

interface PathTrailProps {
  look?: 'text' | 'line' | 'button'
}

function PathTrail({ look = 'text' }: PathTrailProps) {
  return (
    <Breadcrumb variant={look}>
      <PathSteps />
    </Breadcrumb>
  )
}

function LineTrail() {
  return <PathTrail look="line" />
}

function ButtonTrail() {
  return <PathTrail look="button" />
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

function AccountChevronTrail() {
  return <AccountTrail divider="chevron" />
}

function AccountSlashTrail() {
  return <AccountTrail divider="slash" />
}

const meta = {
  title: 'Breadcrumb',
  component: BreadcrumbStory,
} satisfies Meta<typeof BreadcrumbStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function isNorthwindAccount(accessibleName: string) {
  return accessibleName.includes(copy.northwind)
}

function isHarborAccount(accessibleName: string) {
  return accessibleName.includes(copy.harbor)
}

async function openTheAccountMenu({ canvas, userEvent }: PlayStep) {
  const accountButton = canvas.getByRole('button', {
    name: isNorthwindAccount,
  })

  await userEvent.click(accountButton)

  await waitFor(async function showHarborAccount() {
    const harborChoice = screen.getByRole('menuitem', {
      name: isHarborAccount,
    })

    await expect(harborChoice).toBeVisible()
  })
}

export const Composed: Story = {}

export const TextLine: Story = {
  render: LineTrail,
}

export const Button: Story = {
  render: ButtonTrail,
}

export const AccountChevron: Story = {
  render: AccountChevronTrail,
  play: openTheAccountMenu,
}

export const AccountSlash: Story = {
  render: AccountSlashTrail,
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
