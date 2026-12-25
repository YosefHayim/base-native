import Head from 'expo-router/head'

import en from '../en.json'

interface PageTitleProps {
  title: string
}

export function PageTitle({ title }: PageTitleProps) {
  const tabTitle = `${title} | ${en.productName}`

  return (
    <Head>
      <title>{tabTitle}</title>
    </Head>
  )
}
