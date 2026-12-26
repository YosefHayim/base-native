import Head from 'expo-router/head'

import { writeTabTitle } from './page-metadata'

interface PageTitleProps {
  title: string
}

export function PageTitle({ title }: PageTitleProps) {
  const tabTitle = writeTabTitle(title)

  return (
    <Head>
      <title>{tabTitle}</title>
    </Head>
  )
}
