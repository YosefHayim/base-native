import type { ComponentProps } from 'react'
import { DirectionProvider } from 'touchmade/direction'
import { RateApp } from 'touchmade/rate-app'

import copy from '@/copy/rate-app.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const hebrewWords = {
  ...copy.hebrew,
  title: function writeHebrewTitle() {
    return copy.hebrew.title
  },
}

export function RateAppExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.doorsApi} name={copy.doorsName} span="half">
          <StillRateApp layout="doors" />
        </ExampleCase>
        <ExampleCase api={copy.rowsApi} name={copy.rowsName} span="half">
          <StillRateApp layout="rows" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.storeNote} title={copy.storeTitle}>
        <ExampleCase api={copy.appleApi} name={copy.appleName} span="half">
          <StillRateApp layout="rows" store="apple-app-store" />
        </ExampleCase>
        <ExampleCase api={copy.googleApi} name={copy.googleName} span="half">
          <StillRateApp layout="rows" store="google-play" />
        </ExampleCase>
        <ExampleCase api={copy.galaxyApi} name={copy.galaxyName} span="half">
          <StillRateApp layout="rows" store="samsung-galaxy-store" />
        </ExampleCase>
        <ExampleCase api={copy.huaweiApi} name={copy.huaweiName} span="half">
          <StillRateApp layout="rows" store="huawei-appgallery" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.wordsNote} title={copy.wordsTitle}>
        <ExampleCase api={copy.hebrewApi} name={copy.hebrewName} span="half">
          <DirectionProvider direction="rtl">
            <StillRateApp
              appName={copy.hebrew.appName}
              store="apple-app-store"
              words={hebrewWords}
            />
          </DirectionProvider>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

type StillRateAppProps = Partial<ComponentProps<typeof RateApp>>

function StillRateApp({
  appName = copy.appName,
  ...settings
}: StillRateAppProps) {
  return (
    <RateApp
      appName={appName}
      entrance="none"
      onOpenStore={doNothing}
      onWriteToUs={doNothing}
      {...settings}
    />
  )
}

function doNothing() {}
