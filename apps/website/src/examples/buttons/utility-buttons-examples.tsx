import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  type UtilityAction,
  UtilityButton,
  UtilityCloseButton,
  type UtilityCloseVariant,
  type UtilitySize,
  type UtilityVariant,
} from 'touchmade/utility-buttons'

import copy from '@/copy/utility-buttons.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface ActionExample {
  id: UtilityAction
  name: string
  api: string
}

interface SizeExample {
  id: UtilitySize
  name: string
  api: string
}

interface StateExample {
  id: UtilityVariant
  name: string
  api: string
}

interface CloseExample {
  id: UtilityCloseVariant
  name: string
  api: string
}

function ignorePress() {}

function showAction(example: ActionExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="third"
    >
      <View style={styles.row}>
        <View style={styles.stack}>
          <UtilityButton
            action={example.id}
            entrance="none"
            label={example.name}
            variant="secondary"
            onPress={ignorePress}
          />
          <Text style={styles.caption}>{copy.secondary}</Text>
        </View>

        <View style={styles.stack}>
          <UtilityButton
            action={example.id}
            entrance="none"
            label={example.name}
            variant="ghost"
            onPress={ignorePress}
          />
          <Text style={styles.caption}>{copy.tertiary}</Text>
        </View>
      </View>
    </ExampleCase>
  )
}

function showSize(example: SizeExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <View style={styles.row}>
        <UtilityButton
          action="copy"
          entrance="none"
          label={copy.copy}
          size={example.id}
          onPress={ignorePress}
        />

        <UtilityButton
          action="settings"
          entrance="none"
          label={copy.settings}
          size={example.id}
          variant="ghost"
          onPress={ignorePress}
        />
      </View>
    </ExampleCase>
  )
}

function showState(example: StateExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="quarter"
    >
      <UtilityButton
        action="edit"
        entrance="none"
        disabled
        label={example.name}
        variant={example.id}
        onPress={ignorePress}
      />
    </ExampleCase>
  )
}

function showClose(example: CloseExample) {
  return (
    <ExampleCase
      key={example.id}
      api={example.api}
      name={example.name}
      span="third"
    >
      <UtilityCloseButton
        entrance="none"
        label={example.name}
        variant={example.id}
        onPress={ignorePress}
      />
    </ExampleCase>
  )
}

export function UtilityButtonsExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.actionsNote} title={copy.actionsTitle}>
        {ACTION_EXAMPLES.map(showAction)}
      </ExampleGroup>

      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_EXAMPLES.map(showSize)}
      </ExampleGroup>

      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        {STATE_EXAMPLES.map(showState)}
      </ExampleGroup>

      <ExampleGroup note={copy.closeNote} title={copy.closeTitle}>
        {CLOSE_EXAMPLES.map(showClose)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const CAPTION_GAP = 4
const CAPTION_SIZE = 12

const styles = StyleSheet.create({
  row: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: design.actionGap,
  },
  stack: {
    alignItems: 'center',
    gap: CAPTION_GAP,
  },
  caption: {
    color: design.mutedForeground,
    fontSize: CAPTION_SIZE,
  },
})

const ACTION_EXAMPLES: readonly ActionExample[] = [
  { id: 'copy', name: copy.copy, api: copy.copyApi },
  { id: 'edit', name: copy.edit, api: copy.editApi },
  { id: 'expand', name: copy.expand, api: copy.expandApi },
  { id: 'more', name: copy.more, api: copy.moreApi },
  { id: 'settings', name: copy.settings, api: copy.settingsApi },
  { id: 'dismiss', name: copy.dismiss, api: copy.dismissApi },
]

const SIZE_EXAMPLES: readonly SizeExample[] = [
  { id: 'xs', name: copy.extraSmall, api: copy.extraSmallApi },
  { id: 'sm', name: copy.small, api: copy.smallApi },
  { id: 'md', name: copy.medium, api: copy.mediumApi },
  { id: 'lg', name: copy.large, api: copy.largeApi },
]

const STATE_EXAMPLES: readonly StateExample[] = [
  {
    id: 'secondary',
    name: copy.disabledSecondary,
    api: copy.disabledSecondaryApi,
  },
  {
    id: 'ghost',
    name: copy.disabledTertiary,
    api: copy.disabledTertiaryApi,
  },
]

const CLOSE_EXAMPLES: readonly CloseExample[] = [
  { id: 'light', name: copy.lightClose, api: copy.lightCloseApi },
  { id: 'dark', name: copy.darkClose, api: copy.darkCloseApi },
]
