import {
  ScrollViewStyleReset,
  useServerDocumentContext,
} from 'expo-router/html'
import type { ReactNode } from 'react'

import { siteUrl } from '@/docs/docs-urls'
import {
  applyStoredThemeEarly,
  createPageStyleSheet,
} from '@/docs/theme-document'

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
        {headNodes}
        <link href={`${siteUrl}/llms.txt`} rel="describedby" />
        <style id="tm-design">{createPageStyleSheet()}</style>
        <script>{applyStoredThemeEarly}</script>
      </head>
      <body {...bodyAttributes}>
        {children}
        {bodyNodes}
      </body>
    </html>
  )
}
