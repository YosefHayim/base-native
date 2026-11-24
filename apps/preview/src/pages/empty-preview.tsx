import { Button } from 'base-native/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from 'base-native/empty'
import { theme } from 'base-native/theme'
import { StyleSheet, Text } from 'react-native'

import copy from '@/copy/empty.json'

export function EmptyPreview() {
  return (
    <Empty style={looks.empty}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Text style={looks.mediaMark}>{copy.mediaMark}</Text>
        </EmptyMedia>
        <EmptyTitle>{copy.emptyTitle}</EmptyTitle>
        <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
      </EmptyHeader>

      <EmptyContent>
        <Button label={copy.emptyAction} variant="outline" />
      </EmptyContent>
    </Empty>
  )
}

const looks = StyleSheet.create({
  empty: {
    maxWidth: theme.dialogMaxWidth,
  },
  mediaMark: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '500',
  },
})
