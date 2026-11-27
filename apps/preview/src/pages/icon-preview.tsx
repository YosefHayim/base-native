import { Icon, type IconName, listIconNames } from 'base-native/icon'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/icon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface SizeCase {
  api: string
  id: string
  name: string
  side: number
}

interface ToneCase {
  api: string
  color: string
  id: string
  name: string
}

function showName(name: IconName) {
  const api = `name="${name}"`

  return (
    <SampleCase key={name} api={api} name={name} span="quarter">
      <View style={looks.iconWell}>
        <Icon height={32} name={name} width={32} />
      </View>
    </SampleCase>
  )
}

function showSize(item: SizeCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="quarter">
      <View style={looks.iconWell}>
        <Icon height={item.side} name="search" width={item.side} />
      </View>
    </SampleCase>
  )
}

function showTone(item: ToneCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="third">
      <View style={looks.iconWell}>
        <Icon color={item.color} height={32} name="warning" width={32} />
      </View>
    </SampleCase>
  )
}

export function IconPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.namesNote} title={copy.namesTitle}>
        {listIconNames().map(showName)}
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {SIZE_CASES.map(showSize)}
      </SampleGroup>

      <SampleGroup note={copy.tonesNote} title={copy.tonesTitle}>
        {TONE_CASES.map(showTone)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  iconWell: {
    width: '100%',
    minHeight: theme.controlHeightLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const SIZE_CASES: readonly SizeCase[] = [
  {
    api: copy.smallApi,
    id: 'small',
    name: copy.small,
    side: 16,
  },
  {
    api: copy.mediumApi,
    id: 'medium',
    name: copy.medium,
    side: 24,
  },
  {
    api: copy.largeApi,
    id: 'large',
    name: copy.large,
    side: 32,
  },
]

const TONE_CASES: readonly ToneCase[] = [
  {
    api: copy.foregroundApi,
    color: theme.foreground,
    id: 'foreground',
    name: copy.foreground,
  },
  {
    api: copy.mutedApi,
    color: theme.mutedForeground,
    id: 'muted',
    name: copy.muted,
  },
  {
    api: copy.destructiveApi,
    color: theme.destructive,
    id: 'destructive',
    name: copy.destructive,
  },
]
