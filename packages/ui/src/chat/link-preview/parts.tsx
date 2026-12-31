// How a link preview works. How it looks is in link-preview.tsx.
import { type ReactNode, useState } from 'react'
import {
  Image,
  type ImageStyle,
  Linking,
  Platform,
  Pressable,
  type StyleProp,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { canOpenAddress, readSiteName } from './link-preview-address'
import {
  englishLinkPreviewWords,
  type LinkPreviewWords,
} from './link-preview-words'

export type LinkPreviewLayout = 'wide' | 'small'

export interface LinkPreviewProps {
  url: string
  title?: string
  description?: string
  // The address of a picture, or a picture the app draws itself.
  picture?: ReactNode
  layout?: LinkPreviewLayout
  busy?: boolean
  onPress?: (url: string) => void
  onRemove?: () => void
  words?: SomeWords<LinkPreviewWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export type LinkPreviewState = ReturnType<typeof useLinkPreview>

interface LinkPreviewBoxProps {
  entrance: EntrancePreset | undefined
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface LinkPreviewPressProps {
  preview: LinkPreviewState
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface LinkPreviewRemoveProps {
  preview: LinkPreviewState
  onPress: () => void
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface PreviewPictureProps {
  preview: LinkPreviewState
  picture: ReactNode
  style: StyleProp<ImageStyle>
}

export function useLinkPreview({
  url,
  title,
  picture,
  busy = false,
  onPress,
  words: passedWords,
}: LinkPreviewProps) {
  const words = useWords('linkPreview', englishLinkPreviewWords, passedWords)
  const [failedPicture, setFailedPicture] = useState<ReactNode>(null)

  const siteName = readSiteName(url)
  const hasPicture =
    busy == false && picture != null && picture != failedPicture
  const isPressable = onPress != null || canOpenAddress(url)

  function forgetPicture() {
    setFailedPicture(picture)
  }

  function openLink() {
    if (onPress != null) {
      onPress(url)
      return
    }

    Linking.openURL(url)
  }

  let spokenLabel = siteName

  if (title != null) {
    spokenLabel = `${title}, ${siteName}`
  }

  if (busy) {
    spokenLabel = `${words.loadingPreview}, ${siteName}`
  }

  // In a browser it is a true link, so it can be copied or opened in a new tab.
  let press: object = { onPress: openLink }

  if (Platform.OS == 'web' && onPress == null) {
    press = { href: url, hrefAttrs: { rel: 'noreferrer', target: 'blank' } }
  }

  return {
    words,
    siteName,
    busy,
    hasPicture,
    isPressable,
    spokenLabel,
    press,
    forgetPicture,
  }
}

export function LinkPreviewBox({
  entrance,
  style,
  children,
}: LinkPreviewBoxProps) {
  return (
    <Entrance preset={entrance} style={style}>
      {children}
    </Entrance>
  )
}

// The whole card opens the link.
export function LinkPreviewPress({
  preview,
  style,
  children,
}: LinkPreviewPressProps) {
  return (
    <Pressable
      accessibilityLabel={preview.spokenLabel}
      accessibilityRole="link"
      aria-busy={preview.busy}
      disabled={preview.isPressable == false}
      style={style}
      {...(preview.isPressable && preview.press)}
    >
      {children}
    </Pressable>
  )
}

export function LinkPreviewRemove({
  preview,
  onPress,
  style,
  children,
}: LinkPreviewRemoveProps) {
  return (
    <Pressable
      accessibilityLabel={preview.words.removePreview}
      accessibilityRole="button"
      onPress={onPress}
      style={style}
    >
      {children}
    </Pressable>
  )
}

export function PreviewPicture({
  preview,
  picture,
  style,
}: PreviewPictureProps) {
  if (typeof picture != 'string') {
    return picture
  }

  return (
    <Image
      aria-hidden={true}
      onError={preview.forgetPicture}
      resizeMode="cover"
      source={{ uri: picture }}
      style={style}
    />
  )
}
