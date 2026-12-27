import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

interface DocsPageBodyProps {
  children: ReactNode
  isPageLoading: boolean
}

export function DocsPageBody({ children }: DocsPageBodyProps) {
  return <View style={looks.pageBody}>{children}</View>
}

const looks = StyleSheet.create({
  pageBody: {
    width: '100%',
    alignItems: 'center',
  },
})
