import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { FlyingComments } from 'touchmade/flying-comments'

import copy from '@/copy/flying-comments.json'
import { FlyingCommentsExamples } from '@/examples/chat/flying-comments-examples'
import { FlyingCommentsShowcase } from '@/examples/chat/flying-comments-showcase'
import { Sunset } from '@/examples/chat/flying-comments-sunset'

const meta = {
  title: 'Flying comments',
  component: FlyingCommentsExamples,
} satisfies Meta<typeof FlyingCommentsExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const calmDesign = createDesign({ motion: { speed: 'off' } })
const hebrewComments = [
  { id: '1', name: 'נועה', text: 'איזה אור!' },
  { id: '2', name: 'יואב', text: 'איפה זה?' },
  { id: '3', name: 'תמר', text: 'הייתי שם בקיץ שעבר' },
  { id: '4', name: 'רון', text: 'אהבתי', own: true },
]

function readLeft(element: HTMLElement) {
  return element.getBoundingClientRect().left
}

export const Preview: Story = {}

// A test run ends every movement at once, so a comment that may fly is across
// right away, and one that is paused is still there.
export const Pause: Story = {
  render: function showPausedOnPhone() {
    return (
      <View style={styles.phone}>
        <FlyingComments
          comments={copy.comments}
          defaultPaused
          entrance="none"
          speed={20}
        >
          <Sunset height={190} />
        </FlyingComments>
      </View>
    )
  },
  play: async function letCommentsGoOn({ canvasElement }: PlayStep) {
    const page = within(canvasElement)
    const pausedComment = await page.findByText('That light!')
    const leftWhenPaused = readLeft(pausedComment)

    await userEvent.hover(page.getByRole('button', { name: 'Go on' }))
    expect(readLeft(pausedComment)).toBe(leftWhenPaused)

    await userEvent.click(page.getByRole('button', { name: 'Go on' }))

    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible()
    await waitFor(function seesItFly() {
      expect(readLeft(pausedComment)).not.toBe(leftWhenPaused)
    })
  },
}

export const ListInstead: Story = {
  render: function showShowcase() {
    return <FlyingCommentsShowcase />
  },
  play: async function openList({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    // What flies is not there for a screen reader, and the list is.
    await expect(page.queryByRole('list')).toBeNull()
    await userEvent.click(page.getByRole('button', { name: 'Show as a list' }))
    await expect(page.getAllByRole('listitem')).toHaveLength(
      copy.comments.length,
    )
  },
}

export const LessMotion: Story = {
  render: function showCalm() {
    return (
      <DesignProvider design={calmDesign}>
        <FlyingComments comments={copy.comments}>
          <Sunset height={190} />
        </FlyingComments>
      </DesignProvider>
    )
  },
  play: async function findList({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await expect(page.getByRole('list', { name: 'Comments' })).toBeVisible()
    await expect(page.queryByRole('button')).toBeNull()
  },
}

export const RightToLeft: Story = {
  render: function showRightToLeft() {
    return (
      <DirectionProvider direction="rtl">
        <View style={styles.phone}>
          <FlyingComments comments={hebrewComments} entrance="none">
            <Sunset height={190} />
          </FlyingComments>
        </View>
      </DirectionProvider>
    )
  },
  play: async function fliesToTheRight({ canvasElement }: PlayStep) {
    const page = within(canvasElement)

    await page.findByText('איזה אור!')

    function readCommentLeft() {
      return readLeft(page.getByText('איזה אור!'))
    }

    const leftAtStart = readCommentLeft()

    await waitFor(function seesItFly() {
      expect(readCommentLeft()).toBeGreaterThan(leftAtStart + 5)
    })
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 340,
  },
})
