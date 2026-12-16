import { NavBar } from 'base-native/nav-bar'
import { useEffect } from 'react'
import copy from '@/copy/nav-bar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

interface NavBarSample {
  api: string
  backLabel: string | null
  name: string
  title: string
  trailingLabel: string | null
}

const NAV_BAR_SAMPLES: readonly NavBarSample[] = [
  {
    api: copy.titleOnlyApi,
    backLabel: null,
    name: copy.titleOnlyName,
    title: copy.inboxTitle,
    trailingLabel: null,
  },
  {
    api: copy.backTitleApi,
    backLabel: copy.back,
    name: copy.backTitleName,
    title: copy.messageTitle,
    trailingLabel: null,
  },
  {
    api: copy.bothEndsApi,
    backLabel: copy.back,
    name: copy.bothEndsName,
    title: copy.threadTitle,
    trailingLabel: copy.edit,
  },
]

function showNavBarSample(sample: NavBarSample) {
  return (
    <SampleCase
      key={sample.name}
      api={sample.api}
      name={sample.name}
      span="full"
    >
      <NavBar
        backLabel={sample.backLabel}
        entrance="none"
        title={sample.title}
        trailingLabel={sample.trailingLabel}
      />
    </SampleCase>
  )
}

export function NavBarPreview() {
  useEffect(installThemeColors, [])

  return (
    <SampleBoard>
      <SampleGroup note={copy.casesNote} title={copy.casesTitle}>
        {NAV_BAR_SAMPLES.map(showNavBarSample)}
      </SampleGroup>
    </SampleBoard>
  )
}
