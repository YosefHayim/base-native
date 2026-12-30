import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'

import copy from '@/copy/dropdown-menu.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

function showStatus(status: string) {
  return (
    <DropdownMenuRadioItem key={status} value={status}>
      {status}
    </DropdownMenuRadioItem>
  )
}

export function DropdownMenuShowcase() {
  const [status, setStatus] = useState(copy.showcase.statuses[0] ?? '')

  return (
    <ShowcaseSheet>
      <View style={styles.issue}>
        <Text style={styles.title}>{copy.showcase.issue}</Text>
        <Text style={styles.line}>{copy.showcase.owner}</Text>
      </View>

      <View>
        <DropdownMenu entrance="none">
          <DropdownMenuTrigger style={styles.trigger}>
            <Text style={styles.triggerWords}>{status}</Text>
          </DropdownMenuTrigger>

          <DropdownMenuContent>
            <DropdownMenuLabel>{copy.showcase.heading}</DropdownMenuLabel>

            <DropdownMenuRadioGroup value={status} onValueChange={setStatus}>
              {copy.showcase.statuses.map(showStatus)}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  issue: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: design.controlHeight,
    paddingHorizontal: design.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusMedium,
  },
  triggerWords: {
    color: design.foreground,
    fontSize: design.labelSize,
    fontWeight: '500',
  },
})
