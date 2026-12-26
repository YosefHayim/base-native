import {
  type MarketingContactCopy,
  type MarketingContactField,
  MarketingContactSection,
} from 'base-native/marketing-contact-sections'

import copy from '@/copy/marketing-contact-sections.json'
import { MarketingSheet } from '@/docs/marketing-sheet'

const FIELDS = copy.showcase.fields.map(
  function toContactField(field): MarketingContactField {
    if (field.id == 'email') {
      return { ...field, kind: 'email' }
    }

    return { ...field, kind: 'text' }
  },
)

const CONTACT_COPY: MarketingContactCopy = {
  ...copy.showcase,
  fields: FIELDS,
  items: [],
}

export function MarketingContactSectionsShowcase() {
  return (
    <MarketingSheet>
      <MarketingContactSection
        copy={CONTACT_COPY}
        entrance="none"
        isFramed={false}
        layout="simpleForm"
      />
    </MarketingSheet>
  )
}
