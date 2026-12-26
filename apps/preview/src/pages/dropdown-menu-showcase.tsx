import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { theme } from 'base-native/theme'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/dropdown-menu.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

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
      <View style={looks.issue}>
        <Text style={looks.title}>{copy.showcase.issue}</Text>
        <Text style={looks.line}>{copy.showcase.owner}</Text>
      </View>

      <View>
        <DropdownMenu entrance="none">
          <DropdownMenuTrigger style={looks.trigger}>
            <Text style={looks.triggerWords}>{status}</Text>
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

const looks = StyleSheet.create({
  issue: {
    gap: 4,
  },
  title: {
    color: theme.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  line: {
    color: theme.mutedForeground,
    fontSize: 13,
  },
  trigger: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    minHeight: theme.controlHeight,
    paddingHorizontal: theme.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  triggerWords: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
})
