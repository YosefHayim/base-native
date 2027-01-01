import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import {
  ActionSheet,
  ActionSheetCancel,
  ActionSheetChoice,
  ActionSheetGroup,
  ActionSheetPanel,
} from 'touchmade/action-sheet'
import { Avatar, type AvatarDrawingFamily } from 'touchmade/avatar'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import type { CallKind } from 'touchmade/incoming-call-screen'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'
import { PhotoGrid } from 'touchmade/photo-grid'
import { ProfileScreen, type ProfileSection } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'

import { listSharedFiles, listSharedLinks } from './chat-rules'
import type { SentFile } from './file-rules'
import {
  type Chat,
  listNumbers,
  messagesWords,
  type Person,
  reportReasons,
} from './messages-data'
import { describeForGrid, isPhotoOrVideo, showGridPicture } from './sent-files'

interface PersonScreenProps {
  chat: Chat
  // Who is in it, when it is a group.
  members: readonly Person[]
  insets: ScreenInsets
  onBack: () => void
  onCall: (kind: CallKind) => void
  onWrite: () => void
  onSearch: () => void
  onOpenPicture: () => void
  onOpenShared: () => void
  onOpenFile: (file: SentFile) => void
  onOpenPerson: (personId: string) => void
  onMutedChange: (isMuted: boolean) => void
  onBlockedChange: (isBlocked: boolean) => void
  onReport: () => void
}

type Question = 'block' | 'report'

const NEWEST_PICTURES = 3
const PICTURE_SIDE = 112

// A person or a group, with everything you share.
export function PersonScreen({
  chat,
  members,
  insets,
  onBack,
  onCall,
  onWrite,
  onSearch,
  onOpenPicture,
  onOpenShared,
  onOpenFile,
  onOpenPerson,
  onMutedChange,
  onBlockedChange,
  onReport,
}: PersonScreenProps) {
  // The question stays while it moves away, so its words don't vanish first.
  const [question, setQuestion] = useState<Question>('block')
  const [isAsking, setIsAsking] = useState(false)
  const { isMuted, isBlocked, isReported } = chat
  const { id, name, face, userName, line, isGroup } = chat.person
  const files = listSharedFiles(chat.messages).reverse()
  const newestPictures = files.filter(isPhotoOrVideo).slice(0, NEWEST_PICTURES)
  const sharedCount = files.length + listSharedLinks(chat.messages).length
  let drawing: AvatarDrawingFamily = 'people'

  if (isGroup) {
    drawing = 'forms'
  }

  function ask(nextQuestion: Question) {
    setQuestion(nextQuestion)
    setIsAsking(true)
  }

  const talkSection: ProfileSection = {
    id: 'talk',
    title: messagesWords.talkTo,
    children: (
      <ScreenRowGroup>
        <ScreenRow
          sign={<RowSign name="chat" />}
          title={messagesWords.write}
          onPress={onWrite}
        />
        {isGroup == false && isBlocked == false && (
          <ScreenRow
            sign={<RowSign name="phone" />}
            title={messagesWords.call}
            onPress={function callThem() {
              onCall('voice')
            }}
          />
        )}
        {isGroup == false && isBlocked == false && (
          <ScreenRow
            sign={<RowSign name="video" />}
            title={messagesWords.videoCall}
            onPress={function callThemWithVideo() {
              onCall('video')
            }}
          />
        )}
      </ScreenRowGroup>
    ),
  }

  const membersSection: ProfileSection = {
    id: 'members',
    title: messagesWords.members,
    children: (
      <ScreenRowGroup>
        {members.map(function showMember(member) {
          return (
            <ScreenRow
              key={member.id}
              line={member.line}
              sign={
                <Avatar
                  entrance="none"
                  name={member.name}
                  person={member.face}
                />
              }
              title={member.name}
              onPress={function openMember() {
                onOpenPerson(member.id)
              }}
            />
          )
        })}
      </ScreenRowGroup>
    ),
  }

  const sharedSection: ProfileSection = {
    id: 'shared',
    title: messagesWords.shared,
    children: (
      <View style={styles.shared}>
        {newestPictures.length > 0 && (
          <PhotoGrid
            columns={NEWEST_PICTURES}
            entrance="none"
            height={PICTURE_SIDE}
            label={messagesWords.sharedPhotos}
            photos={newestPictures.map(describeForGrid)}
            renderPhoto={showGridPicture}
            tools={false}
            onPhotoPress={function openLarge({ file }) {
              onOpenFile(file)
            }}
          />
        )}
        <ScreenRowGroup>
          <ScreenRow
            sign={<RowSign name="picture" />}
            title={messagesWords.everythingShared}
            value={String(sharedCount)}
            onPress={onOpenShared}
          />
        </ScreenRowGroup>
      </View>
    ),
  }

  const chatSection: ProfileSection = {
    id: 'chat',
    title: messagesWords.conversation,
    children: (
      <ScreenRowGroup>
        <ScreenRow
          sign={<RowSign name="search" />}
          title={messagesWords.searchChat}
          onPress={onSearch}
        />
        <ScreenRow
          checked={isMuted}
          line={messagesWords.muteLine}
          sign={<RowSign name="bell" />}
          title={messagesWords.mute}
          onPress={function toggleMuted() {
            onMutedChange(isMuted == false)
          }}
        />
      </ScreenRowGroup>
    ),
  }

  const troubleSection: ProfileSection = {
    id: 'trouble',
    title: messagesWords.trouble,
    children: (
      <ScreenRowGroup>
        {isBlocked && (
          <ScreenRow
            hasArrow={false}
            line={messagesWords.blockedLine}
            title={messagesWords.unblock}
            onPress={function unblock() {
              onBlockedChange(false)
            }}
          />
        )}
        {isBlocked == false && (
          <ScreenRow
            hasArrow={false}
            title={messagesWords.block}
            variant="destructive"
            onPress={function askToBlock() {
              ask('block')
            }}
          />
        )}
        {isReported && (
          <ScreenRow
            disabled={true}
            hasArrow={false}
            line={messagesWords.reportedLine}
            title={messagesWords.reported}
          />
        )}
        {isReported == false && (
          <ScreenRow
            hasArrow={false}
            title={messagesWords.report}
            variant="destructive"
            onPress={function askToReport() {
              ask('report')
            }}
          />
        )}
      </ScreenRowGroup>
    ),
  }

  let sections = [talkSection, sharedSection, chatSection, troubleSection]

  if (isGroup) {
    sections = [talkSection, membersSection, sharedSection, chatSection]
  }

  return (
    <View style={styles.whole}>
      <ProfileScreen
        drawing={drawing}
        flyingPictureId={id}
        insets={insets}
        numbers={listNumbers(id)}
        person={{
          name,
          line,
          person: face,
          ...(userName != null && { userName }),
        }}
        sections={sections}
        onBack={onBack}
        onOpenPicture={onOpenPicture}
      />

      <ActionSheet
        entrance="none"
        open={isAsking}
        style={styles.question}
        onOpenChange={setIsAsking}
      >
        <ActionSheetPanel docked={true} style={styles.questionRoom}>
          <View style={{ paddingBottom: insets.bottom }}>
            {question == 'block' && (
              <ActionSheetGroup
                description={messagesWords.blockLine}
                title={`${messagesWords.block} ${name}?`}
              >
                <ActionSheetChoice
                  variant="destructive"
                  label={messagesWords.block}
                  onPress={function block() {
                    onBlockedChange(true)
                  }}
                />
              </ActionSheetGroup>
            )}
            {question == 'report' && (
              <ActionSheetGroup
                description={messagesWords.reportLine}
                title={`${messagesWords.report} ${name}?`}
              >
                {reportReasons.map(function showReason(reason) {
                  return (
                    <ActionSheetChoice
                      key={reason}
                      label={reason}
                      onPress={onReport}
                    />
                  )
                })}
              </ActionSheetGroup>
            )}
            <ActionSheetCancel label={messagesWords.cancel} />
          </View>
        </ActionSheetPanel>
      </ActionSheet>
    </View>
  )
}

interface RowSignProps {
  name: IconName
}

function RowSign({ name }: RowSignProps) {
  return <Icon height={22} name={name} width={22} />
}

const styles = StyleSheet.create({
  whole: {
    flex: 1,
    minHeight: 0,
  },
  shared: {
    gap: 8,
  },
  question: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'box-none',
  },
  questionRoom: {
    width: '100%',
    height: '100%',
    borderRadius: 0,
    backgroundColor: design.transparent,
  },
})
