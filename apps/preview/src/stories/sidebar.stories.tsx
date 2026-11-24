import type { Meta, StoryObj } from '@storybook/react-native'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
} from 'base-native/sidebar'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/sidebar.json'

const previewMinHeight = 280

const railMarks = [
  { mark: copy.railInbox, name: copy.firstPage },
  { mark: copy.railReports, name: copy.secondPage },
  { mark: copy.railSettings, name: copy.thirdPage },
]

const dailyPages = [copy.firstPage, copy.secondPage]

const setupPages = [copy.thirdPage, copy.fourthPage]

interface NestedPagePress {
  name: string
  onPress: () => void
}

function showSidebarPage(pageName: string) {
  return (
    <SidebarMenuItem key={pageName}>
      <SidebarMenuButton>{pageName}</SidebarMenuButton>
    </SidebarMenuItem>
  )
}

function showNestedPage(nestedPage: NestedPagePress) {
  return (
    <SidebarMenuSubItem key={nestedPage.name}>
      <SidebarMenuButton
        onPress={nestedPage.onPress}
        tooltip={nestedPage.name}
      >
        {nestedPage.name}
      </SidebarMenuButton>
    </SidebarMenuSubItem>
  )
}

function SidebarStory() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar>
        <SidebarHeader>
          <Text style={looks.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton>{copy.firstPage}</SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuItem>
              <SidebarMenuButton>{copy.secondPage}</SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function DualTierStory() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar
        chosenRailName={copy.firstPage}
        layout="dualTier"
        railMarks={railMarks}
      >
        <SidebarHeader>
          <Text style={looks.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu>{dailyPages.map(showSidebarPage)}</SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function SlimStory() {
  const [chosenPage, setChosenPage] = useState(copy.firstPage)

  function handleRailPress(railName: string) {
    setChosenPage(railName)
  }

  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar
        chosenRailName={chosenPage}
        layout="slim"
        onRailPress={handleRailPress}
        railMarks={railMarks}
      />

      <SidebarInset style={looks.inset}>
        <Text
          accessibilityLabel={copy.currentPage}
          accessibilityLiveRegion="polite"
          style={looks.page}
        >
          {chosenPage}
        </Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function SectionDividersStory() {
  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar layout="sectionDividers">
        <SidebarHeader>
          <Text style={looks.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarMenu>{dailyPages.map(showSidebarPage)}</SidebarMenu>
          </SidebarGroup>

          <SidebarSeparator />

          <SidebarGroup>
            <SidebarMenu>{setupPages.map(showSidebarPage)}</SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />
        <Text style={looks.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function SectionSubheadingsStory() {
  const [chosenPage, setChosenPage] = useState(copy.pageTitle)

  function handleInboxPress() {
    setChosenPage(copy.firstPage)
  }

  function handleDraftsPress() {
    setChosenPage(copy.nestedPage)
  }

  const nestedPages: readonly NestedPagePress[] = [
    { name: copy.firstPage, onPress: handleInboxPress },
    { name: copy.nestedPage, onPress: handleDraftsPress },
  ]

  return (
    <SidebarProvider style={looks.frame}>
      <Sidebar layout="sectionSubheadings">
        <SidebarHeader>
          <Text style={looks.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{copy.groupLabel}</SidebarGroupLabel>
            <SidebarMenuSub>{nestedPages.map(showNestedPage)}</SidebarMenuSub>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={looks.inset}>
        <SidebarTrigger />

        <Text
          accessibilityLabel={copy.currentPage}
          accessibilityLiveRegion="polite"
          style={looks.page}
        >
          {chosenPage}
        </Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

const meta = {
  title: 'Sidebar',
  component: SidebarStory,
} satisfies Meta<typeof SidebarStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressARailPage({ canvas, userEvent }: PlayStep) {
  const currentPage = canvas.getByLabelText(copy.currentPage)

  await expect(currentPage).toHaveTextContent(copy.firstPage)

  const reportsPage = canvas.getByRole('button', { name: copy.secondPage })

  await userEvent.click(reportsPage)

  await expect(currentPage).toHaveTextContent(copy.secondPage)
}

async function pressTheNestedPage({ canvas, userEvent }: PlayStep) {
  const currentPage = canvas.getByLabelText(copy.currentPage)

  await expect(currentPage).toHaveTextContent(copy.pageTitle)

  const draftsPage = canvas.getByRole('button', { name: copy.nestedPage })

  await userEvent.click(draftsPage)

  await expect(currentPage).toHaveTextContent(copy.nestedPage)
}

export const Composed: Story = {}

export const DualTier: Story = {
  render: DualTierStory,
}

export const Slim: Story = {
  play: pressARailPage,
  render: SlimStory,
}

export const SectionDividers: Story = {
  render: SectionDividersStory,
}

export const SectionSubheadings: Story = {
  play: pressTheNestedPage,
  render: SectionSubheadingsStory,
}

const looks = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    minHeight: previewMinHeight,
  },
  header: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  inset: {
    padding: theme.dialogPadding,
    gap: theme.dialogGap,
  },
  page: {
    color: theme.foreground,
    fontSize: theme.bodySize,
  },
})
