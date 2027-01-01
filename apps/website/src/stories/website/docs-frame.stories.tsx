import type { Meta, StoryObj } from '@storybook/react-native'
import { ExpoRoot } from 'expo-router'
import Head from 'expo-router/head'
import { type ComponentType, lazy, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor, within } from 'storybook/test'

import RootLayout from '@/app/_layout'
import DocsLayout from '@/app/(docs)/_layout'
import { QUIET_TIME } from '@/docs/page-turn/turn-times'
import { PageTitle } from '@/docs/shell/page-title'

import en from '@/en.json'

const SCROLLED_DOWN = 1200
const SMALLEST_PRESS_AREA = 44

const meta = {
  title: 'Docs frame',
  component: DocsWithSlowPage,
} satisfies Meta<typeof DocsWithSlowPage>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

// The real frame of the site, with one page that loads until the button is
// pressed.
function DocsWithSlowPage() {
  const [slowPage] = useState(createSlowPage)
  const [siteFiles] = useState(function listSiteFiles() {
    return createSiteFiles(slowPage.Page)
  })

  return (
    <View style={styles.window}>
      <ExpoRoot
        context={siteFiles}
        location="/getting-started"
        wrapper={Head.Provider}
      />

      <Pressable role="button" onPress={slowPage.finishLoading}>
        <Text>Finish loading</Text>
      </Pressable>
    </View>
  )
}

async function waitsAsTheOldPage({ canvas, userEvent }: PlayStep) {
  await canvas.findByText('The page being left')

  canvas.getByRole('main').scrollTop = SCROLLED_DOWN

  const topBar = within(canvas.getByRole('banner'))
  const designLink = topBar.getByRole('link', { name: en.designLink })
  const pressedAt = performance.now()

  await userEvent.click(designLink)
  await expect(countPictures()).toBe(1)

  const spokenWords = await canvas.findByText(en.pageLoading)
  const waitedMilliseconds = performance.now() - pressedAt
  const announcement = spokenWords.closest('[role="status"]')

  await expect(waitedMilliseconds).toBeGreaterThanOrEqual(QUIET_TIME)
  await expect(announcement).toHaveAttribute('aria-live', 'polite')
  await expect(canvas.getByRole('banner')).toBeVisible()
  await expect(canvas.queryByRole('contentinfo')).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: 'Finish loading' }))

  const slowPage = await canvas.findByText('The page that was slow')

  await expect(slowPage).toBeVisible()
  await expect(canvas.queryByText(en.pageLoading)).toBeNull()
  await expect(canvas.getByRole('contentinfo')).toBeInTheDocument()
  await waitFor(function oldPageHasGone() {
    expect(countPictures()).toBe(0)
  })
}

function countPictures() {
  return document.querySelectorAll('.page-picture').length
}

async function fitsAFinger({ canvas }: PlayStep) {
  await canvas.findByText('The page being left')

  const topButtons = within(canvas.getByRole('banner')).getAllByRole('button')
  const footerLinks = within(canvas.getByRole('contentinfo')).getAllByRole(
    'link',
  )

  for (const pressable of [...topButtons, ...footerLinks]) {
    const { width, height } = pressable.getBoundingClientRect()

    await expect(width).toBeGreaterThanOrEqual(SMALLEST_PRESS_AREA)
    await expect(height).toBeGreaterThanOrEqual(SMALLEST_PRESS_AREA)
  }
}

function createSlowPage() {
  let finishLoading = function finishBeforeStart() {}

  const Page = lazy(function loadSlowPage() {
    return new Promise<{ default: ComponentType }>(
      function keepWaiting(resolve) {
        finishLoading = function finish() {
          resolve({ default: SlowPage })
        }
      },
    )
  })

  return {
    Page,
    finishLoading() {
      finishLoading()
    },
  }
}

// What Metro makes of the app folder, for the four files this test needs.
function createSiteFiles(SlowRoute: ComponentType) {
  const files = new Map()

  files.set('./_layout.tsx', { default: RootLayout })
  files.set('./(docs)/_layout.tsx', { default: DocsLayout })
  files.set('./(docs)/getting-started.tsx', { default: LeftPage })
  files.set('./(docs)/design.tsx', { default: SlowRoute })

  function openFile(address: string) {
    return files.get(address)
  }

  return Object.assign(openFile, {
    id: 'site-files',
    keys() {
      return [...files.keys()]
    },
    resolve(address: string) {
      return address
    },
  })
}

function LeftPage() {
  return (
    <View style={styles.longPage}>
      <PageTitle title="Long page" />
      <Text>The page being left</Text>
    </View>
  )
}

function SlowPage() {
  return (
    <View>
      <PageTitle title="Slow page" />
      <Text>The page that was slow</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  window: {
    height: 700,
  },
  longPage: {
    height: 4000,
  },
})

export const OldPageStaysUntilTheNewOneIsThere: Story = {
  play: waitsAsTheOldPage,
}

export const ButtonsFitAFinger: Story = { play: fitsAFinger }
