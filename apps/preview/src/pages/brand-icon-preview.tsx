import {
  BrandIcon,
  type BrandIconName,
  listBrandIconNames,
} from 'base-native/brand-icon'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/brand-icon.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface BrandCase {
  api: string
  id: string
  name: string
  target: BrandIconName
}

function showBrand(name: BrandIconName) {
  const api = `name="${name}"`

  return (
    <SampleCase key={name} api={api} name={name} span="quarter">
      <View style={looks.iconWell}>
        <BrandIcon height={32} name={name} width={32} />
      </View>
    </SampleCase>
  )
}

function showOverride(item: BrandCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="half">
      <View style={looks.iconWell}>
        <BrandIcon
          {...(item.id == 'mono' ? { color: theme.foreground } : {})}
          height={40}
          name={item.target}
          width={40}
        />
      </View>
    </SampleCase>
  )
}

function showVendoredSource(item: BrandCase) {
  return (
    <SampleCase key={item.id} api={item.api} name={item.name} span="half">
      <View style={looks.iconWell}>
        <BrandIcon height={40} name={item.target} width={40} />
      </View>
    </SampleCase>
  )
}

export function BrandIconPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.namesNote} title={copy.namesTitle}>
        {listBrandIconNames().map(showBrand)}
      </SampleGroup>

      <SampleGroup note={copy.overridesNote} title={copy.overridesTitle}>
        {OVERRIDE_CASES.map(showOverride)}
      </SampleGroup>

      <SampleGroup note={copy.sourceNote} title={copy.sourceTitle}>
        {SOURCE_CASES.map(showVendoredSource)}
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

const OVERRIDE_CASES: readonly BrandCase[] = [
  {
    api: copy.monoApi,
    id: 'mono',
    name: copy.mono,
    target: 'github',
  },
  {
    api: copy.brandApi,
    id: 'brand',
    name: copy.brand,
    target: 'github',
  },
]

const SOURCE_CASES: readonly BrandCase[] = [
  {
    api: copy.googleApi,
    id: 'google',
    name: copy.google,
    target: 'google',
  },
  {
    api: copy.figmaApi,
    id: 'figma',
    name: copy.figma,
    target: 'figma',
  },
]
