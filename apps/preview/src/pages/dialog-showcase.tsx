import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { Dialog } from 'base-native/dialog'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/dialog.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

export function DialogShowcase() {
  const [isAsking, setIsAsking] = useState(false)
  const [isPublished, setIsPublished] = useState(false)

  function handlePublishPress() {
    setIsAsking(true)
  }

  function handleConfirmPress() {
    setIsPublished(true)
    setIsAsking(false)
  }

  function handleCancelPress() {
    setIsAsking(false)
  }

  function handleUnpublishPress() {
    setIsPublished(false)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.words}>
        <Text style={looks.title}>{copy.showcase.menu}</Text>
        <MenuState isPublished={isPublished} />
      </View>

      {/* Grouped, so the closed dialog adds no gap of its own. */}
      <View>
        <MenuButton
          isPublished={isPublished}
          onPublish={handlePublishPress}
          onUnpublish={handleUnpublishPress}
        />

        <Dialog
          closeLabel={copy.close}
          entrance="none"
          open={isAsking}
          description={copy.showcase.message}
          title={copy.showcase.question}
          onOpenChange={setIsAsking}
        >
          <Button
            entrance="none"
            label={copy.cancel}
            variant="outline"
            onPress={handleCancelPress}
          />
          <Button
            entrance="none"
            label={copy.showcase.publish}
            variant="primary"
            onPress={handleConfirmPress}
          />
        </Dialog>
      </View>
    </ShowcaseSheet>
  )
}

interface MenuStateProps {
  isPublished: boolean
}

function MenuState({ isPublished }: MenuStateProps) {
  if (isPublished) {
    return <Text style={looks.line}>{copy.showcase.published}</Text>
  }

  return <Text style={looks.line}>{copy.showcase.draft}</Text>
}

interface MenuButtonProps {
  isPublished: boolean
  onPublish: () => void
  onUnpublish: () => void
}

function MenuButton({ isPublished, onPublish, onUnpublish }: MenuButtonProps) {
  if (isPublished) {
    return (
      <Button
        entrance="none"
        label={copy.showcase.unpublish}
        variant="outline"
        onPress={onUnpublish}
      />
    )
  }

  return (
    <Button
      entrance="none"
      label={copy.showcase.publish}
      variant="primary"
      onPress={onPublish}
    />
  )
}

const looks = StyleSheet.create({
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
})
