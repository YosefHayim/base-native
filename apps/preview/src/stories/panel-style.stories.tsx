import type { Meta, StoryObj } from '@storybook/react-native'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from 'base-native/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from 'base-native/select'
import {
  type SelectionMotion,
  selectionMotionOfApp,
} from 'base-native/use-selection-motion'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'
import { expect, screen, waitFor } from 'storybook/test'

const OPEN = 'Open'
const CHOICE = 'Archive'

const MOTIONS: readonly SelectionMotion[] = ['classic', 'liquid']

const fullyOpenAfter = 700

type PanelKind = 'menu' | 'popover' | 'list'

interface TwoAppsProps {
  kind: PanelKind
  style: StyleProp<ViewStyle>
}

const looks = StyleSheet.create({
  apps: {
    alignItems: 'flex-start',
    paddingTop: 40,
    paddingStart: 40,
  },
  app: {
    width: 200,
    height: 40,
  },
  pushed: {
    marginTop: 24,
    marginStart: 12,
  },
  atTheTop: {
    top: 6,
    left: 30,
  },
  moved: {
    width: 260,
    transform: [{ translateY: 18 }],
  },
  half: {
    width: '50%',
  },
})

function Panel({ kind, style }: TwoAppsProps) {
  switch (kind) {
    case 'menu':
      return (
        <DropdownMenu entrance="none">
          <DropdownMenuTrigger>{OPEN}</DropdownMenuTrigger>
          <DropdownMenuContent style={style}>
            <DropdownMenuItem>{CHOICE}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )

    case 'popover':
      return (
        <Popover entrance="none">
          <PopoverTrigger>
            <Text>{OPEN}</Text>
          </PopoverTrigger>
          <PopoverContent style={style}>
            <Text>{CHOICE}</Text>
          </PopoverContent>
        </Popover>
      )

    case 'list':
      return (
        <Select entrance="none">
          <SelectTrigger>
            <SelectValue placeholder={OPEN} />
          </SelectTrigger>
          <SelectContent position="popper" style={style}>
            <SelectItem value={CHOICE}>{CHOICE}</SelectItem>
          </SelectContent>
        </Select>
      )
  }
}

function TwoApps({ kind, style }: TwoAppsProps) {
  return (
    <View style={looks.apps}>
      {MOTIONS.map(function showApp(motion) {
        return (
          <selectionMotionOfApp.Provider key={motion} value={motion}>
            <View style={looks.app}>
              <Panel kind={kind} style={style} />
            </View>
          </selectionMotionOfApp.Provider>
        )
      })}
    </View>
  )
}

const meta = {
  title: 'Panel style',
  component: TwoApps,
  args: { kind: 'menu', style: looks.pushed },
} satisfies Meta<typeof TwoApps>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function namesTheOpener(accessibleName: string) {
  return accessibleName.startsWith(OPEN)
}

// The panel is the nearest box around the choice that has a border.
function findPanel(choice: HTMLElement): Element {
  let panel: Element | null = choice.parentElement

  while (panel != null) {
    if (getComputedStyle(panel).borderTopWidth != '0px') {
      return panel
    }

    panel = panel.parentElement
  }

  throw new Error('The panel has no border.')
}

async function readPanelPlace(step: PlayStep, motion: SelectionMotion) {
  const { canvas, userEvent } = step
  const openers = canvas.getAllByRole('button', { name: namesTheOpener })
  const opener = openers[MOTIONS.indexOf(motion)]

  if (opener == null) {
    throw new Error('There is nothing to press.')
  }

  await userEvent.click(opener)

  const choice = await screen.findByText(CHOICE)

  await new Promise(function waitUntilOpen(resolve) {
    setTimeout(resolve, fullyOpenAfter)
  })

  const panelPlace = findPanel(choice).getBoundingClientRect()
  const openerPlace = opener.getBoundingClientRect()

  await userEvent.keyboard('{Escape}')
  await waitFor(function expectClosed() {
    expect(screen.queryByText(CHOICE)).toBeNull()
  })

  return {
    left: Math.round(panelPlace.left),
    top: Math.round(panelPlace.top),
    belowOpener: Math.round(panelPlace.top - openerPlace.bottom),
    width: Math.round(panelPlace.width),
    height: Math.round(panelPlace.height),
  }
}

async function expectSamePlaceBelowOpener(step: PlayStep) {
  const { top: _, ...classic } = await readPanelPlace(step, 'classic')
  const { top: __, ...liquid } = await readPanelPlace(step, 'liquid')

  await expect(liquid).toEqual(classic)
}

async function expectSamePlaceInWindow(step: PlayStep) {
  const { belowOpener: _, ...classic } = await readPanelPlace(step, 'classic')
  const { belowOpener: __, ...liquid } = await readPanelPlace(step, 'liquid')

  await expect(liquid).toEqual(classic)
  await expect(liquid.top).toBe(6)
}

export const MenuWithMargin: Story = { play: expectSamePlaceBelowOpener }

export const PopoverWithMargin: Story = {
  args: { kind: 'popover' },
  play: expectSamePlaceBelowOpener,
}

export const ListWithMargin: Story = {
  args: { kind: 'list' },
  play: expectSamePlaceBelowOpener,
}

export const MenuWithItsOwnPlace: Story = {
  args: { style: looks.atTheTop },
  play: expectSamePlaceInWindow,
}

export const MenuWithTransform: Story = {
  args: { style: looks.moved },
  play: expectSamePlaceBelowOpener,
}

export const MenuHalfAsWideAsTheWindow: Story = {
  args: { style: looks.half },
  play: expectSamePlaceBelowOpener,
}
