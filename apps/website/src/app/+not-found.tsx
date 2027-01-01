import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/not-found.json'
import { ActionLink } from '@/docs/shell/action-link'
import { PageTitle } from '@/docs/shell/page-title'

export default function NotFoundRoute() {
  return (
    <View style={styles.page}>
      <PageTitle title={copy.title} />
      <Text accessibilityRole="header" style={styles.title}>
        {copy.title}
      </Text>
      <Text style={styles.description}>{copy.description}</Text>
      <ActionLink href="/components" label={copy.components} size="lg" />
      <ActionLink href="/" label={copy.home} size="sm" />
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    padding: 24,
    backgroundColor: design.background,
  },
  title: {
    color: design.foreground,
    fontSize: 28,
    fontWeight: '600',
    textAlign: 'center',
  },
  description: {
    color: design.mutedForeground,
    fontSize: 16,
    textAlign: 'center',
  },
})
