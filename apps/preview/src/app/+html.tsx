import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from 'expo-router/html'
import type { ReactNode } from 'react'

import { catalogueSamples } from '@/docs/catalogue-samples'
import { siteUrl } from '@/docs/docs-urls'
import { loadedSamples } from '@/docs/loaded-samples'
import { LostScriptsMessage, watchScriptsEarly } from '@/docs/lost-scripts'
import { newsMessages, writeEarlyNewsScript } from '@/docs/news/news'
import {
  applyStoredThemeEarly,
  createPageStyleSheet,
} from '@/docs/theme-document'
import { builtRowParts } from '@/front-page/built-row-parts'
import { loadedRowParts } from '@/front-page/loaded-row-parts'
import { builtScreens } from '@/pricing/booking-app/built-screens'
import { loadedScreens } from '@/pricing/booking-app/loaded-screens'
import { chosenFont } from '@/site-font/chosen-font'
import type * as PageFont from '@/site-font/comparison/page-font'
import { PROJECT_KEY_NAME } from '@/statistics/project-key'
import { PROJECT_KEY } from '@/statistics/settings'
import { SUPPORT_PAGE, SUPPORT_PAGE_NAME } from '@/support/support-page'

// Only the build reads this file, so no visitor loads all of them.
loadedSamples.addAll(catalogueSamples)
loadedRowParts.addAll(builtRowParts)
loadedScreens.addAll(builtScreens)

const showNewsEarly = writeEarlyNewsScript(newsMessages)

// Every page shows English letters at once, so their file starts to load first.
const firstFontFile = chosenFont.letters?.files.find(function hasLatin(file) {
  return file.script == 'latin'
})

const fontComparison = pickFontComparison()

// Only while the website is being made: see pickFontSwitch in the root layout.
function pickFontComparison(): typeof PageFont | null {
  if (__DEV__) {
    return require('@/site-font/comparison/page-font')
  }

  return null
}

interface BuiltPageProps {
  children: ReactNode
}

// The frame around every page that is built ahead of time. The colors are part
// of it, so the first drawing already looks right.
export default function BuiltPage({ children }: BuiltPageProps) {
  const { bodyAttributes, bodyNodes, htmlAttributes, headNodes } =
    useServerDocumentContext()

  return (
    <html lang="en" {...htmlAttributes}>
      <head>
        <meta charSet="utf-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <ScrollViewStyleReset />
        <meta content={PROJECT_KEY} name={PROJECT_KEY_NAME} />
        <meta content={SUPPORT_PAGE} name={SUPPORT_PAGE_NAME} />
        <script>{watchScriptsEarly}</script>
        {headNodes}
        <link href={`${siteUrl}/llms.txt`} rel="describedby" />
        <style id="tm-design">{createPageStyleSheet()}</style>
        {firstFontFile != null && (
          <link
            as="font"
            crossOrigin="anonymous"
            href={firstFontFile.address}
            rel="preload"
            type="font/woff2"
          />
        )}
        <script>{applyStoredThemeEarly}</script>
        <script>{showNewsEarly}</script>
        {fontComparison != null && (
          <>
            <style>{fontComparison.comparisonStyleSheet}</style>
            <script>{fontComparison.applySavedFontEarly}</script>
          </>
        )}
      </head>
      <body {...bodyAttributes}>
        {children}
        <LostScriptsMessage />
        {bodyNodes}
      </body>
    </html>
  )
}
