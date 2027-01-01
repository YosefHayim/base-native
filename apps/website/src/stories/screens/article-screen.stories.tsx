import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, fn, waitFor } from 'storybook/test'
import { ArticleScreen } from 'touchmade/article-screen'
import { Avatar } from 'touchmade/avatar'

import copy from '@/copy/article-screen.json'
import { readArticleParts } from '@/examples/screens/article-screen-examples'

const openNext = fn()

const meta = {
  title: 'Article screen',
  component: ArticleScreen,
  args: {
    title: copy.article.title,
    line: copy.article.line,
    author: {
      name: copy.article.author,
      picture: <Avatar name={copy.article.author} />,
    },
    publishedOn: copy.article.publishedOn,
    parts: readArticleParts(copy.article),
    next: { title: copy.nextArticle.title, onOpen: openNext },
    onFinish: fn(),
    onLetterSizeChange: fn(),
    onPartChange: fn(),
  },
  decorators: [
    function PhoneHigh(Story) {
      return (
        <View style={styles.phone}>
          <Story />
        </View>
      )
    },
  ],
} satisfies Meta<typeof ArticleScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readToTheEnd({ canvas, userEvent, args }: PlayStep) {
  await expect(canvas.getByText('3 min left')).toBeInTheDocument()

  const nextArticle = canvas.getByRole('button', {
    name: function isNextArticle(buttonName) {
      return buttonName.includes(copy.nextArticle.title)
    },
  })

  nextArticle.scrollIntoView()

  await waitFor(function articleIsFinished() {
    expect(args.onFinish).toHaveBeenCalled()
    expect(canvas.queryAllByText('Finished')).not.toHaveLength(0)
  })

  canvas.getByRole('heading', { name: copy.article.title }).scrollIntoView()
  await waitFor(function startsAgain() {
    expect(canvas.queryAllByText('Finished')).toHaveLength(0)
  })

  nextArticle.scrollIntoView()
  await waitFor(function isFinishedAgain() {
    expect(canvas.queryAllByText('Finished')).not.toHaveLength(0)
  })
  await expect(args.onFinish).toHaveBeenCalledTimes(1)

  await userEvent.click(nextArticle)
  await expect(openNext).toHaveBeenCalled()
}

async function makeTheLettersBigger({ canvas, args }: PlayStep) {
  fireEvent.click(canvas.getByRole('button', { name: 'Letter size' }))

  const huge = await canvas.findByRole('radio', { name: 'Huge letters' })

  fireEvent.click(huge)
  await expect(huge).toBeChecked()
  await expect(args.onLetterSizeChange).toHaveBeenCalledWith('huge')
}

async function comeBack({ args }: PlayStep) {
  await waitFor(function sixthPartIsCurrent() {
    expect(args.onPartChange).toHaveBeenLastCalledWith(6)
  })
}

export const Reading: Story = {
  play: readToTheEnd,
}

export const LetterSize: Story = {
  play: makeTheLettersBigger,
}

export const ComingBack: Story = {
  args: { firstPart: 6 },
  play: comeBack,
}

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 740,
  },
})
