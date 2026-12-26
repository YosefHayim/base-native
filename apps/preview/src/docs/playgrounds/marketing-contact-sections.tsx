import {
  type MarketingContactField,
  type MarketingContactItem,
  MarketingContactSection,
} from 'base-native/marketing-contact-sections'

import copy from '@/copy/marketing-contact-sections.json'

import { createPlayground } from '../playground-section/playground'

const contactFields: MarketingContactField[] = [
  {
    id: 'name',
    label: copy.playgroundNameLabel,
    placeholder: copy.playgroundNamePlaceholder,
    kind: 'text',
  },
  {
    id: 'email',
    label: copy.playgroundEmailLabel,
    placeholder: copy.playgroundEmailPlaceholder,
    kind: 'email',
  },
]

const contactItems: MarketingContactItem[] = [
  {
    id: 'email',
    glyph: 'mail',
    title: copy.playgroundEmailTitle,
    detail: copy.playgroundEmailDetail,
  },
  {
    id: 'phone',
    glyph: 'phone',
    title: copy.playgroundPhoneTitle,
    detail: copy.playgroundPhoneDetail,
  },
]

const shownLinks = copy.copyPlain.links.slice(0, 2)

const contact = {
  ...copy.copyPlain,
  fields: contactFields,
  items: contactItems,
  links: shownLinks,
}

// MarketingContactGlyph is a type in the table, not a prop of the section.
const rowsOfRealProps = copy.api.filter(function isRealProp(row) {
  return row.name != 'MarketingContactGlyph'
})

export const marketingContactSectionsPlayground = createPlayground({
  control: MarketingContactSection,
  apiRows: rowsOfRealProps,
  importsByPath: {
    'base-native/marketing-contact-sections': { MarketingContactSection },
  },
  start: <MarketingContactSection layout="simpleForm" copy={contact} />,
  kinds: {
    layout: {
      type: 'choice',
      choices: [
        'simpleForm',
        'formWithMap',
        'formWithImage',
        'simpleLinks',
        'map',
        'simpleIcons',
        'iconsWithForm',
        'iconsWithImage',
        'iconsWithMap',
        'iconCards',
        'centeredMap',
        'featureTabsWithMap',
        'vectorMap',
      ],
    },
  },
  dataTypes: { copy: 'MarketingContactCopy' },
  isWide: true,
})
