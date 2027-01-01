import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Toaster, toast } from 'touchmade/toast'

import copy from '@/copy/toast.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'

// The page has more examples, and each shows only its own toasts.
const ROTA_TOASTER = 'rota'

export function ToastShowcase() {
  const [isSaved, setIsSaved] = useState(false)

  function takeBack() {
    setIsSaved(false)
  }

  function saveRota() {
    setIsSaved(true)

    toast.success(copy.savedTitle, {
      description: copy.savedLine,
      actionLabel: copy.action,
      onActionPress: takeBack,
      toasterId: ROTA_TOASTER,
    })
  }

  function exportRota() {
    toast.warning(copy.storageTitle, {
      description: copy.storageLine,
      toasterId: ROTA_TOASTER,
    })
  }

  function sendRota() {
    toast.error(copy.notSentTitle, {
      description: copy.notSentLine,
      toasterId: ROTA_TOASTER,
    })
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>
        <Text style={styles.line}>
          {isSaved && copy.showcaseSaved}
          {isSaved == false && copy.showcaseNotSaved}
        </Text>
      </View>

      <View style={styles.days}>
        {copy.showcaseDays.map(function showDay({ day, people }) {
          return (
            <View key={day} style={styles.day}>
              <Text style={styles.label}>{day}</Text>
              <Text style={styles.line}>{people}</Text>
            </View>
          )
        })}
      </View>

      <View style={styles.buttons}>
        <Button
          entrance="none"
          label={copy.showcaseSave}
          onPress={saveRota}
          style={styles.button}
        />
        <Button
          entrance="none"
          label={copy.showcaseExport}
          onPress={exportRota}
          style={styles.button}
          variant="secondary"
        />
        <Button
          entrance="none"
          label={copy.showcaseSend}
          onPress={sendRota}
          style={styles.button}
          variant="secondary"
        />
      </View>

      <Toaster
        words={{ close: copy.closeLabel }}
        position="top-center"
        toasterId={ROTA_TOASTER}
      />
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  days: {
    gap: 14,
  },
  day: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  label: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  buttons: {
    flexDirection: 'row',
    gap: design.actionGap,
  },
  button: {
    flexGrow: 1,
  },
})
