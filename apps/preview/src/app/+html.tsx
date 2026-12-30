import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from 'expo-router/html'
import type { ReactNode } from 'react'

import { catalogueCardPictures } from '@/docs/catalogue/catalogue-card-pictures'
import { loadedCardPictures } from '@/docs/catalogue/loaded-card-pictures'
import { newsMessages, writeEarlyNewsScript } from '@/docs/news/news'
import { addBuiltWakingParts } from '@/docs/shell/built-waking-parts'
import { siteUrl } from '@/docs/shell/docs-urls'
import {
  LostScriptsMessage,
  watchScriptsEarly,
} from '@/docs/shell/lost-scripts'
import { createPageStyleSheet } from '@/docs/theme/page-style-sheet'
import { applyStoredThemeEarly } from '@/docs/theme/theme-document'
import { CopyAgainMessage, keepPressesEarly } from '@/docs/window/early-presses'
import { builtRowParts } from '@/front-page/built-row-parts'
import { loadedRowParts } from '@/front-page/loaded-row-parts'
import { builtScreens } from '@/pricing/booking-app/built-screens'
import { loadedScreens } from '@/pricing/booking-app/loaded-screens'
import { firstFontFile } from '@/site-font/style-sheet'
import { PROJECT_KEY_NAME } from '@/statistics/project-key'
import { PROJECT_KEY } from '@/statistics/settings'
import { SUPPORT_PAGE, SUPPORT_PAGE_NAME } from '@/support/support-page'

// Only the build reads this file, so no visitor loads all of them.
loadedCardPictures.addAll(catalogueCardPictures)
loadedRowParts.addAll(builtRowParts)
loadedScreens.addAll(builtScreens)
addBuiltWakingParts()

const showNewsEarly = writeEarlyNewsScript(newsMessages)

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
        <script>{keepPressesEarly}</script>
        {headNodes}
        <link href={`${siteUrl}/llms.txt`} rel="describedby" />
        <style id="tm-design">{createPageStyleSheet()}</style>
        <link
          as="font"
          crossOrigin="anonymous"
          href={firstFontFile}
          rel="preload"
          type="font/woff2"
        />
        <script>{applyStoredThemeEarly}</script>
        <script>{showNewsEarly}</script>
      </head>
      <body {...bodyAttributes}>
        {children}
        <LostScriptsMessage />
        <CopyAgainMessage />
        {bodyNodes}
      </body>
    </html>
  )
}
