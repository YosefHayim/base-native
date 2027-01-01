import type { Meta, StoryObj } from '@storybook/react-native'
import { View } from 'react-native'
import { expect } from 'storybook/test'
import { DesignProvider } from 'touchmade/design-provider'
import { FileIcon } from 'touchmade/file-icon'

import { FileIconExamples } from '@/examples/icons/file-icon-examples'

const meta = {
  title: 'File icon',
  component: FileIconExamples,
} satisfies Meta<typeof FileIconExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function DarkPdfInALightApp() {
  return (
    <DesignProvider colorMode="light">
      <View testID="light">
        <FileIcon kind="pdf" />
      </View>
      <DesignProvider colorMode="dark">
        <View testID="dark">
          <FileIcon kind="pdf" />
        </View>
      </DesignProvider>
    </DesignProvider>
  )
}

// The sheet is drawn first, below the fold, the sign and the letters.
async function drawsADarkSheetInTheDark({ canvas }: PlayStep) {
  const lightSheet = canvas.getByTestId('light').querySelector('path')
  const darkSheet = canvas.getByTestId('dark').querySelector('path')

  await expect(lightSheet).toHaveStyle({ fill: 'rgb(255, 255, 255)' })
  await expect(darkSheet).toHaveStyle({ fill: 'rgb(9, 9, 11)' })
}

export const Sizes: Story = {}

export const LightAndDark: Story = {
  render: DarkPdfInALightApp,
  play: drawsADarkSheetInTheDark,
}
