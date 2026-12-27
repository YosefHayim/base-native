import Head from 'expo-router/head'

import { useReportPageArrival } from './page-arrival'
import { writeTabTitle } from './page-metadata'

interface PageTitleProps {
  title: string
}

// Every page has one, so this is also where a page says it has loaded.
export function PageTitle({ title }: PageTitleProps) {
  const tabTitle = writeTabTitle(title)

  useReportPageArrival()

  return (
    <Head>
      <title>{tabTitle}</title>
    </Head>
  )
}
