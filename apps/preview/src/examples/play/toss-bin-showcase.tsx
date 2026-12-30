import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { TossBin } from 'touchmade/toss-bin'

import copy from '@/copy/toss-bin.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

export function TossBinShowcase() {
  const [notes, setNotes] = useState(copy.showcase.things)
  const [tossedIds, setTossedIds] = useState<readonly string[]>([])

  const hasEveryNote = notes.length == copy.showcase.things.length

  function emptyBin() {
    setNotes(
      notes.filter(function staysOnDesk({ id }) {
        return tossedIds.includes(id) == false
      }),
    )
    setTossedIds([])
  }

  function startAgain() {
    setNotes(copy.showcase.things)
    setTossedIds([])
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcase.heading}</Text>
        <Text style={styles.quiet}>{copy.showcase.line}</Text>
      </View>

      <TossBin
        onTossedIdsChange={setTossedIds}
        style={styles.bin}
        things={notes}
        tossedIds={tossedIds}
      />

      <View style={styles.footer}>
        {tossedIds.length > 0 && (
          <Button
            entrance="none"
            label={copy.showcase.empty}
            onPress={emptyBin}
            size="sm"
            variant="outline"
          />
        )}

        {tossedIds.length == 0 && hasEveryNote == false && (
          <Button
            entrance="none"
            label={copy.showcase.again}
            onPress={startAgain}
            size="sm"
            variant="ghost"
          />
        )}
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  // The bin stays where it is, also when its notes are gone for good.
  bin: {
    minHeight: 320,
  },
  footer: {
    height: 32,
    alignItems: 'center',
    marginTop: -8,
  },
})
