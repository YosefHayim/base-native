import type { Meta, StoryObj } from '@storybook/react-native'
import { StyleSheet, View } from 'react-native'
import { expect, fireEvent, fn, mocked, waitFor } from 'storybook/test'
import {
  findInFront,
  isGoneFromFront,
  pressInFront,
} from '@/stories/steps/walk-steps'
import copy from '@/walks/settings.json'
import { SettingsWalk } from '@/walks/settings-walk'

const meta = {
  title: 'Walk through settings and profile',
  component: SettingsWalk,
  args: {
    startsAt: 'settings',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onHintChange: fn(),
    onLightSignsChange: fn(),
    onThemeChange: fn(),
    onBackChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={styles.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof SettingsWalk>

export default meta

type Story = StoryObj<typeof meta>

const { rows, toasts } = copy

export const TheAppearanceReachesTheWholePhone: Story = {
  play: async function chooseDark(step) {
    await pressInFront(step, /^Appearance/)
    await pressInFront(step, 'Dark', 'radio')

    await waitFor(function phoneIsDark() {
      expect(step.args.onThemeChange).toHaveBeenLastCalledWith('dark')
    })

    await pressInFront(step, 'Same as my phone', 'radio')

    await waitFor(function phoneFollowsThePage() {
      expect(step.args.onThemeChange).toHaveBeenLastCalledWith(null)
    })
  },
}

export const ANewNameShowsOnEveryScreen: Story = {
  play: async function changeTheName(step) {
    await pressInFront(step, /^Noa Levi/)
    await pressInFront(step, 'Edit')

    const nameField = await findInFront(step, 'textbox', 'Name')

    await step.userEvent.clear(nameField)
    await step.userEvent.type(nameField, 'Noa Bar')
    await pressInFront(step, 'Save')
    await findInFront(step, 'heading', 'Noa Bar')
    await pressInFront(step, 'Back')
    await findInFront(step, 'button', /^Noa Bar/)
  },
}

export const AFiringShowsItsCurveWithPlus: Story = {
  args: { startsAt: 'notifications' },
  play: async function getTheCurve(step) {
    await pressInFront(step, /Kiln 2 is cool enough to open,/)
    await findInFront(step, 'heading', 'Celadon bowls')
    await pressInFront(step, copy.firing.seeCurve)
    await pressInFront(step, /^Try 7 days/)
    await pressInFront(step, copy.store.no)
    await findInFront(step, 'heading', copy.screens.paywall)
    await pressInFront(step, /^Try 7 days/)
    await pressInFront(step, copy.store.yes)
    await findInFront(step, 'heading', 'Celadon bowls')
    await isGoneFromFront(step, 'button', copy.firing.seeCurve)
    await pressInFront(step, 'Back')
    await pressInFront(step, 'Back')
    await findInFront(step, 'button', /Free until 19 March/)
  },
}

export const StoppingPlusCanBeTakenBack: Story = {
  args: { startsAt: 'paywall' },
  play: async function stopAndKeep(step) {
    await pressInFront(step, /^Try 7 days/)
    await pressInFront(step, copy.store.yes)
    await pressInFront(step, /Free until 19 March/)
    await pressInFront(step, copy.plan.stop)
    await findInFront(step, 'button', new RegExp(rows.noPlus))
    await pressInFront(step, toasts.keepPlus)
    await findInFront(step, 'button', /Free until 19 March/)
  },
}

export const TheTeamGetsWhatWasLookedFor: Story = {
  args: { startsAt: 'help' },
  play: async function writeToTheTeam(step) {
    const search = await findInFront(step, 'searchbox')

    await step.userEvent.type(search, 'refund')
    await pressInFront(step, 'Write to us')

    const message = await findInFront(step, 'textbox')

    expect(message).toHaveValue(copy.lookedFor.replace('{search}', 'refund'))
  },
}

export const AgreedTermsStayAgreed: Story = {
  args: { startsAt: 'legal' },
  play: async function agree(step) {
    await pressInFront(step, 'I agree')
    await findInFront(step, 'button', new RegExp(rows.termsAgreed))
    await pressInFront(step, new RegExp(`^${rows.terms}`))
    await findInFront(step, 'heading', 'Terms of use')
    await isGoneFromFront(step, 'button', 'I agree')
  },
}

export const ADeletedAccountComesBackByItsSignIn: Story = {
  args: { startsAt: 'delete-account' },
  play: async function deleteAndReturn(step) {
    // Without a pointer, two short presses do what holding does.
    fireEvent.click(await findInFront(step, 'button', 'Hold to delete'))
    fireEvent.click(await findInFront(step, 'button', 'Press again to delete'))
    await pressInFront(step, 'Close')
    await findInFront(step, 'heading', 'Welcome back')

    const password = await waitFor(function findPassword() {
      return step.canvas.getByLabelText('Password', { selector: 'input' })
    })

    await step.userEvent.type(password, 'clay')
    await pressInFront(step, 'Sign in')
    await findInFront(step, 'heading', copy.screens.settings)
  },
}

export const LeavingTheFirstScreenIsTold: Story = {
  play: async function openAndReturn(step) {
    expect(mocked(step.args.onBackChange)).toHaveBeenLastCalledWith(null)
    await pressInFront(step, new RegExp(`^${rows.help}`))
    await findInFront(step, 'heading', 'How can we help?')

    await waitFor(function pageKnowsIt() {
      expect(step.args.onAwayChange).toHaveBeenLastCalledWith(true)
      expect(step.args.onHintChange).toHaveBeenLastCalledWith(copy.hints.help)
    })

    await pressInFront(step, 'Back')

    await waitFor(function isBackAtTheStart() {
      expect(step.args.onAwayChange).toHaveBeenLastCalledWith(false)
      expect(step.args.onBackChange).toHaveBeenLastCalledWith(null)
    })
  },
}

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 780,
    overflow: 'hidden',
  },
})
