import { design } from 'base-native/design'
import {
  type UtilityAction,
  UtilityButton,
  UtilityCloseButton,
  type UtilityCloseVariant,
  type UtilitySize,
  type UtilityVariant,
} from 'base-native/utility-buttons'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/utility-buttons.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface ActionSample {
  id: UtilityAction
  name: string
  api: string
}

interface SizeSample {
  id: UtilitySize
  name: string
  api: string
}

interface StateSample {
  id: UtilityVariant
  name: string
  api: string
}

interface CloseSample {
  id: UtilityCloseVariant
  name: string
  api: string
}

function ignorePress() {}

function showAction(sample: ActionSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <View style={looks.row}>
        <View style={looks.stack}>
          <UtilityButton
            action={sample.id}
            entrance="none"
            label={sample.name}
            variant="secondary"
            onPress={ignorePress}
          />
          <Text style={looks.caption}>{copy.secondary}</Text>
        </View>

        <View style={looks.stack}>
          <UtilityButton
            action={sample.id}
            entrance="none"
            label={sample.name}
            variant="ghost"
            onPress={ignorePress}
          />
          <Text style={looks.caption}>{copy.tertiary}</Text>
        </View>
      </View>
    </SampleCase>
  )
}

function showSize(sample: SizeSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <View style={looks.row}>
        <UtilityButton
          action="copy"
          entrance="none"
          label={copy.copy}
          size={sample.id}
          onPress={ignorePress}
        />

        <UtilityButton
          action="settings"
          entrance="none"
          label={copy.settings}
          size={sample.id}
          variant="ghost"
          onPress={ignorePress}
        />
      </View>
    </SampleCase>
  )
}

function showState(sample: StateSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="quarter"
    >
      <UtilityButton
        action="edit"
        entrance="none"
        disabled
        label={sample.name}
        variant={sample.id}
        onPress={ignorePress}
      />
    </SampleCase>
  )
}

function showClose(sample: CloseSample) {
  return (
    <SampleCase
      key={sample.id}
      api={sample.api}
      name={sample.name}
      span="third"
    >
      <UtilityCloseButton
        entrance="none"
        label={sample.name}
        variant={sample.id}
        onPress={ignorePress}
      />
    </SampleCase>
  )
}

export function UtilityButtonsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.actionsNote} title={copy.actionsTitle}>
        {ACTION_SAMPLES.map(showAction)}
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_SAMPLES.map(showSize)}
      </SampleGroup>

      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        {STATE_SAMPLES.map(showState)}
      </SampleGroup>

      <SampleGroup note={copy.closeNote} title={copy.closeTitle}>
        {CLOSE_SAMPLES.map(showClose)}
      </SampleGroup>
    </SampleBoard>
  )
}

const CAPTION_GAP = 4
const CAPTION_SIZE = 12

const looks = StyleSheet.create({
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

const ACTION_SAMPLES: readonly ActionSample[] = [
  { id: 'copy', name: copy.copy, api: copy.copyApi },
  { id: 'edit', name: copy.edit, api: copy.editApi },
  { id: 'expand', name: copy.expand, api: copy.expandApi },
  { id: 'more', name: copy.more, api: copy.moreApi },
  { id: 'settings', name: copy.settings, api: copy.settingsApi },
  { id: 'dismiss', name: copy.dismiss, api: copy.dismissApi },
]

const SIZE_SAMPLES: readonly SizeSample[] = [
  { id: 'xs', name: copy.extraSmall, api: copy.extraSmallApi },
  { id: 'sm', name: copy.small, api: copy.smallApi },
  { id: 'md', name: copy.medium, api: copy.mediumApi },
  { id: 'lg', name: copy.large, api: copy.largeApi },
]

const STATE_SAMPLES: readonly StateSample[] = [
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

const CLOSE_SAMPLES: readonly CloseSample[] = [
  { id: 'light', name: copy.lightClose, api: copy.lightCloseApi },
  { id: 'dark', name: copy.darkClose, api: copy.darkCloseApi },
]
