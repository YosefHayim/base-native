import {
  type MarketingContactAlign,
  type MarketingContactCopy,
  type MarketingContactGlyph,
  type MarketingContactLayout,
  type MarketingContactMap,
  MarketingContactSection,
  type MarketingContactVariant,
} from 'base-native/marketing-contact-sections'
import type { FieldKind } from 'base-native/text-field'

import copy from '@/copy/marketing-contact-sections.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface RawField {
  id: string
  kind: string
  label: string
  placeholder: string
}

interface RawLink {
  detail: string
  id: string
  label: string
}

interface RawItem {
  detail: string
  glyph: string
  id: string
  title: string
}

interface RawTab {
  detail: string
  id: string
  label: string
  title: string
}

interface RawCopy {
  confirmation: string
  eyebrow: string
  fields: readonly RawField[]
  hoursDetail: string
  hoursTitle: string
  imageLabel: string
  linkAction: string
  links: readonly RawLink[]
  linksTitle: string
  mapCaption: string
  mapLabel: string
  messageLabel: string
  messagePlaceholder: string
  officeDetail: string
  officeTitle: string
  items: readonly RawItem[]
  submitLabel: string
  description: string
  tabs: readonly RawTab[]
  title: string
}

interface RawSample {
  align: string
  api: string
  copy: string
  group: number
  layout: string
  map: string
  name: string
  tone: string
}

interface RawGroup {
  note: string
  title: string
}

interface ContactSample {
  align: MarketingContactAlign
  api: string
  copy: MarketingContactCopy
  group: number
  layout: MarketingContactLayout
  map: MarketingContactMap
  name: string
  tone: MarketingContactVariant
}

function readFieldKind(value: string): FieldKind {
  switch (value) {
    case 'email':
      return 'email'

    case 'number':
      return 'number'

    case 'password':
      return 'password'

    case 'telephone':
      return 'telephone'

    case 'text':
      return 'text'

    case 'url':
      return 'url'

    default:
      throw new Error(`Unknown contact field kind: ${value}`)
  }
}

function readGlyph(value: string): MarketingContactGlyph {
  switch (value) {
    case 'chat':
      return 'chat'

    case 'clock':
      return 'clock'

    case 'mail':
      return 'mail'

    case 'phone':
      return 'phone'

    case 'pin':
      return 'pin'

    default:
      throw new Error(`Unknown contact glyph: ${value}`)
  }
}

function readAlign(value: string): MarketingContactAlign {
  switch (value) {
    case 'center':
      return 'center'

    case 'start':
      return 'start'

    default:
      throw new Error(`Unknown contact alignment: ${value}`)
  }
}

function readLayout(value: string): MarketingContactLayout {
  switch (value) {
    case 'centeredMap':
      return 'centeredMap'

    case 'featureTabsWithMap':
      return 'featureTabsWithMap'

    case 'formWithImage':
      return 'formWithImage'

    case 'formWithMap':
      return 'formWithMap'

    case 'iconCards':
      return 'iconCards'

    case 'iconsWithForm':
      return 'iconsWithForm'

    case 'iconsWithImage':
      return 'iconsWithImage'

    case 'iconsWithMap':
      return 'iconsWithMap'

    case 'map':
      return 'map'

    case 'simpleForm':
      return 'simpleForm'

    case 'simpleIcons':
      return 'simpleIcons'

    case 'simpleLinks':
      return 'simpleLinks'

    case 'vectorMap':
      return 'vectorMap'

    default:
      throw new Error(`Unknown contact layout: ${value}`)
  }
}

function readMap(value: string): MarketingContactMap {
  switch (value) {
    case 'grid':
      return 'grid'

    case 'street':
      return 'street'

    case 'vector':
      return 'vector'

    default:
      throw new Error(`Unknown contact map: ${value}`)
  }
}

function readTone(value: string): MarketingContactVariant {
  switch (value) {
    case 'brand':
      return 'brand'

    case 'plain':
      return 'default'

    case 'soft':
      return 'soft'

    default:
      throw new Error(`Unknown contact tone: ${value}`)
  }
}

function makeCopy(source: RawCopy): MarketingContactCopy {
  return {
    ...source,
    fields: source.fields.map(function keepField(field) {
      return {
        id: field.id,
        kind: readFieldKind(field.kind),
        label: field.label,
        placeholder: field.placeholder,
      }
    }),
    items: source.items.map(function keepItem(item) {
      return {
        detail: item.detail,
        glyph: readGlyph(item.glyph),
        id: item.id,
        title: item.title,
      }
    }),
    links: source.links.map(function keepLink(link) {
      return {
        detail: link.detail,
        id: link.id,
        label: link.label,
      }
    }),
    tabs: source.tabs.map(function keepTab(tab) {
      return {
        detail: tab.detail,
        id: tab.id,
        label: tab.label,
        title: tab.title,
      }
    }),
  }
}

const COPY_SETS: Readonly<Record<string, MarketingContactCopy>> = {
  copyBrand: makeCopy(copy.copyBrand),
  copyPlain: makeCopy(copy.copyPlain),
  copySoft: makeCopy(copy.copySoft),
}

function readCopySet(key: string): MarketingContactCopy {
  const chosen = COPY_SETS[key]
  const isMissing = chosen == null

  if (isMissing) {
    throw new Error(`Unknown contact copy set: ${key}`)
  }

  return chosen
}

const SAMPLES: readonly ContactSample[] = copy.samples.map(function keepSample(
  sample: RawSample,
) {
  return {
    align: readAlign(sample.align),
    api: sample.api,
    copy: readCopySet(sample.copy),
    group: sample.group,
    layout: readLayout(sample.layout),
    map: readMap(sample.map),
    name: sample.name,
    tone: readTone(sample.tone),
  }
})

function showSample(sample: ContactSample) {
  return (
    <SampleCase
      api={sample.api}
      key={sample.name}
      name={sample.name}
      span="full"
    >
      <MarketingContactSection
        align={sample.align}
        copy={sample.copy}
        entrance="none"
        layout={sample.layout}
        map={sample.map}
        variant={sample.tone}
      />
    </SampleCase>
  )
}

function showGroup(group: RawGroup, groupIndex: number) {
  const shownSamples = SAMPLES.filter(function belongsToGroup(sample) {
    return sample.group === groupIndex
  })

  return (
    <SampleGroup key={group.title} note={group.note} title={group.title}>
      {shownSamples.map(showSample)}
    </SampleGroup>
  )
}

export function MarketingContactSectionsPreview() {
  return <SampleBoard>{copy.groups.map(showGroup)}</SampleBoard>
}
