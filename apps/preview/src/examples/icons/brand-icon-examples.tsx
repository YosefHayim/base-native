import { StyleSheet, View } from 'react-native'
import {
  BrandIcon,
  type BrandIconName,
  listBrandIconNames,
} from 'touchmade/brand-icon'
import { design } from 'touchmade/design'

import copy from '@/copy/brand-icon.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface BrandCase {
  api: string
  id: string
  name: string
  target: BrandIconName
}

function showBrand(name: BrandIconName) {
  const api = `name="${name}"`

  return (
    <ExampleCase key={name} api={api} name={name} span="quarter">
      <View style={styles.iconWell}>
        <BrandIcon height={32} name={name} width={32} />
      </View>
    </ExampleCase>
  )
}

function showOverride(item: BrandCase) {
  const markColor = item.id == 'mono' ? { color: design.foreground } : {}

  return (
    <ExampleCase key={item.id} api={item.api} name={item.name} span="half">
      <View style={styles.iconWell}>
        <BrandIcon height={40} name={item.target} width={40} {...markColor} />
      </View>
    </ExampleCase>
  )
}

function showVendoredSource(item: BrandCase) {
  return (
    <ExampleCase key={item.id} api={item.api} name={item.name} span="half">
      <View style={styles.iconWell}>
        <BrandIcon height={40} name={item.target} width={40} />
      </View>
    </ExampleCase>
  )
}

export function BrandIconExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.namesNote} title={copy.namesTitle}>
        {listBrandIconNames().map(showBrand)}
      </ExampleGroup>

      <ExampleGroup note={copy.overridesNote} title={copy.overridesTitle}>
        {OVERRIDE_CASES.map(showOverride)}
      </ExampleGroup>

      <ExampleGroup note={copy.sourceNote} title={copy.sourceTitle}>
        {SOURCE_CASES.map(showVendoredSource)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  iconWell: {
    width: '100%',
    minHeight: design.controlHeightLarge,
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
