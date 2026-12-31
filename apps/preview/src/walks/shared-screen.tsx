import { Linking, StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { ScreenFrame } from 'touchmade/parts/screen-frame'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { PhotoGrid } from 'touchmade/photo-grid'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'touchmade/tabs'

import { listSharedFiles, listSharedLinks } from './chat-rules'
import type { SentFile } from './file-rules'
import { type Chat, messagesWords } from './messages-data'
import {
  describeForGrid,
  FileCard,
  isPhotoOrVideo,
  showGridPicture,
} from './sent-files'
import { VoiceMessage } from './voice-message'

interface SharedScreenProps {
  chat: Chat
  insets: ScreenInsets
  onOpenFile: (file: SentFile) => void
  onBack: () => void
}

const PICTURES_IN_A_ROW = 3
const PICTURE_SIDE = 112

// Everything that went along with the messages, the newest first.
export function SharedScreen({
  chat,
  insets,
  onOpenFile,
  onBack,
}: SharedScreenProps) {
  const files = listSharedFiles(chat.messages).reverse()
  const pictures = files.filter(isPhotoOrVideo)
  const otherFiles = files.filter(function isOther(file) {
    return isPhotoOrVideo(file) == false
  })
  const links = listSharedLinks(chat.messages)
  const rowCount = Math.ceil(pictures.length / PICTURES_IN_A_ROW)

  return (
    <ScreenFrame
      insets={insets}
      line={chat.person.name}
      title={messagesWords.shared}
      onBack={onBack}
    >
      <Tabs defaultValue="photos" entrance="none">
        <TabsList>
          <TabsTrigger value="photos">{messagesWords.sharedPhotos}</TabsTrigger>
          <TabsTrigger value="files">{messagesWords.sharedFiles}</TabsTrigger>
          <TabsTrigger value="links">{messagesWords.sharedLinks}</TabsTrigger>
        </TabsList>

        <TabsContent style={styles.panel} value="photos">
          {pictures.length == 0 && <NothingYet line={messagesWords.noPhotos} />}
          {pictures.length > 0 && (
            <PhotoGrid
              columns={PICTURES_IN_A_ROW}
              entrance="none"
              height={rowCount * PICTURE_SIDE}
              label={messagesWords.sharedPhotos}
              photos={pictures.map(describeForGrid)}
              renderPhoto={showGridPicture}
              tools={false}
              onPhotoPress={function openLarge({ file }) {
                onOpenFile(file)
              }}
            />
          )}
        </TabsContent>

        <TabsContent style={styles.panel} value="files">
          {otherFiles.length == 0 && (
            <NothingYet line={messagesWords.noFiles} />
          )}
          {otherFiles.map(function showFile(file) {
            if (file.kind == 'voice') {
              return <VoiceMessage key={file.id} file={file} />
            }

            return (
              <FileCard
                key={file.id}
                file={file}
                onPress={function openFile() {
                  onOpenFile(file)
                }}
              />
            )
          })}
        </TabsContent>

        <TabsContent style={styles.panel} value="links">
          {links.length == 0 && <NothingYet line={messagesWords.noLinks} />}
          {links.length > 0 && (
            <ScreenRowGroup>
              {links.map(function showLink({ address, site, messageId }) {
                return (
                  <ScreenRow
                    key={`${messageId} ${address}`}
                    line={address}
                    sign={<Icon height={22} name="link" width={22} />}
                    title={site}
                    onPress={function openLink() {
                      Linking.openURL(address)
                    }}
                  />
                )
              })}
            </ScreenRowGroup>
          )}
        </TabsContent>
      </Tabs>
    </ScreenFrame>
  )
}

interface NothingYetProps {
  line: string
}

function NothingYet({ line }: NothingYetProps) {
  const design = useDesign()

  return (
    <View style={styles.nothing}>
      <Text style={[styles.nothingWords, { color: design.mutedForeground }]}>
        {line}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  panel: {
    gap: 8,
    paddingTop: 16,
  },
  nothing: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  nothingWords: {
    textAlign: 'center',
    fontSize: 15,
    lineHeight: 22,
  },
})
