import {
  ContactScreen,
  type ContactPage,
  type ContactWords,
} from 'base-native/marketing-contact-pages'

import copy from '@/copy/marketing-contact-pages.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const words = copy.words satisfies ContactWords

const CONTACT_PAGES: readonly ContactPage[] = [
  'simpleForm',
  'formWithMap',
  'formWithImage',
  'simpleLinks',
  'map',
  'simpleIcons',
  'iconsWithForm',
  'iconsWithImage',
  'iconCards',
  'featureTabsWithMap',
]

function showContactPage(page: ContactPage) {
  return (
    <SampleCase
      key={page}
      api={copy.samples.api}
      name={copy.samples[page]}
      span="full"
    >
      <ContactScreen entrance="none" page={page} words={words} />
    </SampleCase>
  )
}

export function MarketingContactPagesPreview() {
  return (
    <SampleBoard>
      <SampleGroup
        note={copy.samples.groupNote}
        title={copy.samples.groupTitle}
      >
        {CONTACT_PAGES.map(showContactPage)}
      </SampleGroup>
    </SampleBoard>
  )
}
