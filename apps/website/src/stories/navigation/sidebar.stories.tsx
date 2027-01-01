import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'
import { design } from 'touchmade/design'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from 'touchmade/sidebar'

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
      <SidebarMenuButton onPress={nestedPage.onPress} tooltip={nestedPage.name}>
        {nestedPage.name}
      </SidebarMenuButton>
    </SidebarMenuSubItem>
  )
}

function SidebarStory() {
  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar>
        <SidebarHeader>
          <Text style={styles.header}>{copy.header}</Text>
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

      <SidebarInset style={styles.inset}>
        <SidebarTrigger />
        <Text style={styles.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function DualTierStory() {
  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar
        selectedRailName={copy.firstPage}
        layout="dualTier"
        railMarks={railMarks}
      >
        <SidebarHeader>
          <Text style={styles.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarMenu>{dailyPages.map(showSidebarPage)}</SidebarMenu>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={styles.inset}>
        <SidebarTrigger />
        <Text style={styles.page}>{copy.pageTitle}</Text>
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
    <SidebarProvider style={styles.frame}>
      <Sidebar
        selectedRailName={chosenPage}
        layout="slim"
        onRailPress={handleRailPress}
        railMarks={railMarks}
      />

      <SidebarInset style={styles.inset}>
        <Text
          accessibilityLabel={copy.currentPage}
          accessibilityLiveRegion="polite"
          style={styles.page}
        >
          {chosenPage}
        </Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function TwoGroupsWithALineBetweenStory() {
  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar>
        <SidebarHeader>
          <Text style={styles.header}>{copy.header}</Text>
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

      <SidebarInset style={styles.inset}>
        <SidebarTrigger />
        <Text style={styles.page}>{copy.pageTitle}</Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

function NestedPagesUnderALabelStory() {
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
    <SidebarProvider style={styles.frame}>
      <Sidebar>
        <SidebarHeader>
          <Text style={styles.header}>{copy.header}</Text>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{copy.groupLabel}</SidebarGroupLabel>
            <SidebarMenuSub>{nestedPages.map(showNestedPage)}</SidebarMenuSub>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset style={styles.inset}>
        <SidebarTrigger />

        <Text
          accessibilityLabel={copy.currentPage}
          accessibilityLiveRegion="polite"
          style={styles.page}
        >
          {chosenPage}
        </Text>
      </SidebarInset>
    </SidebarProvider>
  )
}

// The app keeps what is typed, and shows only the pages that match.
function SearchedSidebar() {
  const [searchText, setSearchText] = useState('')

  const foundPages = [...dailyPages, ...setupPages].filter(
    function hasSearchText(pageName) {
      return pageName.toLowerCase().includes(searchText.toLowerCase())
    },
  )

  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar>
        <SidebarHeader>
          <SidebarInput
            accessibilityLabel="Find a page"
            onChangeText={setSearchText}
            placeholder="Find a page"
            value={searchText}
          />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>{foundPages.map(showSidebarPage)}</SidebarMenu>
        </SidebarContent>
      </Sidebar>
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

async function findAPage({ canvas, userEvent }: PlayStep) {
  const field = canvas.getByRole('textbox', { name: 'Find a page' })

  await userEvent.type(field, copy.secondPage)
  await expect(field).toHaveValue(copy.secondPage)
  await expect(
    canvas.getByRole('button', { name: copy.secondPage }),
  ).toBeVisible()
  await expect(
    canvas.queryByRole('button', { name: copy.firstPage }),
  ).not.toBeInTheDocument()
}

const longName = 'Customers and companies of the lower valley'
const unreadCount = '12'

function PagesAtTwoDepths() {
  const [openPage, setOpenPage] = useState(copy.firstPage)

  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar entrance="none">
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                active={openPage == copy.firstPage}
                onPress={function openFirstPage() {
                  setOpenPage(copy.firstPage)
                }}
              >
                {copy.firstPage}
              </SidebarMenuButton>
            </SidebarMenuItem>

            <SidebarMenuSub>
              <SidebarMenuSubItem>
                <SidebarMenuSubButton
                  active={openPage == copy.nestedPage}
                  onPress={function openNestedPage() {
                    setOpenPage(copy.nestedPage)
                  }}
                >
                  {copy.nestedPage}
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>

            <SidebarMenuItem>
              <SidebarMenuButton>{longName}</SidebarMenuButton>
              <SidebarMenuBadge>{unreadCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </SidebarProvider>
  )
}

async function marksEveryDepthOnOneEdge({ canvas, userEvent }: PlayStep) {
  function readMark(name: string) {
    const row = canvas.getByRole('button', { name })

    return row.firstElementChild?.getBoundingClientRect()
  }

  const firstMark = readMark(copy.firstPage)

  await expect(firstMark?.width).toBe(3)
  await userEvent.click(canvas.getByRole('button', { name: copy.nestedPage }))

  await waitFor(function expectNestedMark() {
    expect(readMark(copy.nestedPage)?.width).toBe(3)
  })
  await expect(readMark(copy.nestedPage)?.left).toBe(firstMark?.left)
}

async function endsBeforeTheBadge({ canvas }: PlayStep) {
  const name = canvas.getByText(longName).getBoundingClientRect()
  const badge = canvas.getByText(unreadCount).getBoundingClientRect()

  await expect(name.right).toBeLessThanOrEqual(badge.left)
}

const manyUnread = '12,345'
const pinName = 'Pin'

function PageWithABadgeAndAButton() {
  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar entrance="none">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>{longName}</SidebarMenuButton>
            <SidebarMenuBadge>{manyUnread}</SidebarMenuBadge>
            <SidebarMenuAction inRow>{pinName}</SidebarMenuAction>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  )
}

async function keepsNameBadgeAndButtonApart({ canvas }: PlayStep) {
  const name = canvas.getByText(longName).getBoundingClientRect()
  const badge = canvas.getByText(manyUnread).getBoundingClientRect()
  const pin = canvas
    .getByRole('button', { name: pinName })
    .getBoundingClientRect()

  await expect(name.width).toBeGreaterThan(40)
  await expect(name.right).toBeLessThan(badge.left)
  await expect(badge.right).toBeLessThan(pin.left)
}

function SidebarFoldedToSigns() {
  return (
    <SidebarProvider defaultOpen={false} style={styles.frame}>
      <Sidebar collapsible="icon" entrance="none">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip={copy.firstPage}>
              {copy.railInbox}
            </SidebarMenuButton>
            <SidebarMenuBadge>{unreadCount}</SidebarMenuBadge>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarRail />
      </Sidebar>
    </SidebarProvider>
  )
}

async function showsTheSignAlone({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByText(unreadCount)).not.toBeInTheDocument()

  // The edge of the column is a button for the keys too.
  await userEvent.tab()
  await userEvent.tab()
  await expect(
    canvas.getByRole('button', { name: 'Toggle sidebar' }),
  ).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect(canvas.getByText(unreadCount)).toBeVisible()
}

function SidebarThatNeverFolds() {
  return (
    <SidebarProvider style={styles.frame}>
      <Sidebar collapsible="none" entrance="none">
        <SidebarMenu>{dailyPages.map(showSidebarPage)}</SidebarMenu>
      </Sidebar>

      <SidebarInset>
        <SidebarTrigger>{copy.header}</SidebarTrigger>
      </SidebarInset>
    </SidebarProvider>
  )
}

async function opensOverThePage({ canvas, userEvent }: PlayStep) {
  await waitFor(function expectThePageAlone() {
    expect(screen.queryByText(copy.firstPage)).not.toBeInTheDocument()
  })

  const trigger = canvas.getByRole('button', { name: 'Toggle sidebar' })

  await expect(trigger).toHaveTextContent(copy.header)
  await expect(trigger.querySelector('svg')).toBeInTheDocument()
  await userEvent.click(trigger)
  await expect(await screen.findByText(copy.firstPage)).toBeInTheDocument()
}

export const NameBadgeAndButtonStandApart: Story = {
  render: PageWithABadgeAndAButton,
  play: keepsNameBadgeAndButtonApart,
}

export const AFoldedSidebarShowsItsSignsAlone: Story = {
  render: SidebarFoldedToSigns,
  play: showsTheSignAlone,
}

export const OnAPhoneEverySidebarOpensOverThePage: Story = {
  // 320 wide.
  globals: { viewport: { value: 'mobile1' } },
  render: SidebarThatNeverFolds,
  play: opensOverThePage,
}

export const EveryDepthHasItsMarkOnOneEdge: Story = {
  render: PagesAtTwoDepths,
  play: marksEveryDepthOnOneEdge,
}

export const ALongNameEndsBeforeItsBadge: Story = {
  render: PagesAtTwoDepths,
  play: endsBeforeTheBadge,
}

export const TheAppHearsTheSearch: Story = {
  render: SearchedSidebar,
  play: findAPage,
}

export const Composed: Story = {}

export const DualTier: Story = {
  render: DualTierStory,
}

export const Slim: Story = {
  play: pressARailPage,
  render: SlimStory,
}

export const TwoGroupsWithALineBetween: Story = {
  render: TwoGroupsWithALineBetweenStory,
}

export const NestedPagesUnderALabel: Story = {
  play: pressTheNestedPage,
  render: NestedPagesUnderALabelStory,
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
    minHeight: previewMinHeight,
  },
  header: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '600',
  },
  inset: {
    padding: design.dialogPadding,
    gap: design.dialogGap,
  },
  page: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
})
