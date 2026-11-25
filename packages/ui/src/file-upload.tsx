import { Pressable, StyleSheet, Text, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import { FileIcon } from './file-icon'
import { theme } from './theme'

export type UploadStatus = 'uploading' | 'complete' | 'failed'

export interface UploadFile {
  id: string
  name: string
  kind: string
  byteCount: number
  progress: number
  status: UploadStatus
  statusLabel: string
}

interface FileUploadProps {
  prompt: string
  hint: string
  retryLabel: string
  files: readonly UploadFile[]
  onPress: () => void
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
  isDisabled?: boolean
  entrance?: EntrancePreset
}

interface FileUploadRetryProps {
  isFailed: boolean
  label: string
  onPress: () => void
}

interface FileUploadRowProps {
  file: UploadFile
  retryLabel: string
  onRemove: (fileId: string) => void
  onRetry: (fileId: string) => void
}

function FileUploadRetry({ isFailed, label, onPress }: FileUploadRetryProps) {
  if (isFailed) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress}>
        <Text style={looks.retry}>{label}</Text>
      </Pressable>
    )
  }

  return null
}

function FileUploadClose() {
  const closeSide = 12
  const closeStrokeWidth = 1.5

  return (
    <Svg height={closeSide} viewBox="0 0 12 12" width={closeSide}>
      <Path
        d="M3 3 L9 9 M9 3 L3 9"
        stroke={theme.mutedForeground}
        strokeLinecap="round"
        strokeWidth={closeStrokeWidth}
      />
    </Svg>
  )
}

function FileUploadRow({
  file,
  retryLabel,
  onRemove,
  onRetry,
}: FileUploadRowProps) {
  function handleRemovePress() {
    onRemove(file.id)
  }

  function handleRetryPress() {
    onRetry(file.id)
  }

  const isFailed = file.status == 'failed'
  const progressWidth = readProgressWidth(file.progress)
  const byteLabel = readByteLabel(file.byteCount)

  return (
    <View style={looks.row}>
      <FileIcon kind={file.kind} size="s" />

      <View style={looks.details}>
        <Text style={looks.name}>{file.name}</Text>
        <Text style={looks.meta}>{byteLabel}</Text>
        <Text style={looks.meta}>{file.statusLabel}</Text>
        <FileUploadRetry
          isFailed={isFailed}
          label={retryLabel}
          onPress={handleRetryPress}
        />
        <View style={looks.track}>
          <View style={[looks.fill, { width: progressWidth }]} />
        </View>
      </View>

      <Pressable accessibilityRole="button" onPress={handleRemovePress}>
        <FileUploadClose />
      </Pressable>
    </View>
  )
}

function showUploadRow(upload: FileUploadRowProps) {
  return <FileUploadRow key={upload.file.id} {...upload} />
}

export function FileUpload({
  prompt,
  hint,
  retryLabel,
  files,
  onPress,
  onRemove,
  onRetry,
  isDisabled = false,
  entrance = 'rise',
}: FileUploadProps) {
  function showFile(file: UploadFile) {
    return { file, retryLabel, onRemove, onRetry }
  }

  function handleZonePress() {
    const isZoneClosed = isDisabled

    if (isZoneClosed) {
      return
    }

    onPress()
  }

  const listedFiles = files.map(showFile)
  const zoneLook = pickZoneLook(isDisabled)

  return (
    <Entrance preset={entrance} style={looks.stack}>
      <View style={looks.stack}>
        <Pressable
          accessibilityLabel={prompt}
          accessibilityRole="button"
          accessibilityState={{ disabled: isDisabled }}
          disabled={isDisabled}
          onPress={handleZonePress}
          style={zoneLook}
        >
          <Text style={looks.prompt}>{prompt}</Text>
          <Text style={looks.hint}>{hint}</Text>
        </Pressable>
        {listedFiles.map(showUploadRow)}
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  stack: {
    gap: theme.dialogGap,
    alignSelf: 'stretch',
    width: '100%',
    maxWidth: theme.dialogMaxWidth,
  },
  zone: {
    alignItems: 'center',
    gap: theme.captionGap,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderStyle: 'dashed',
    borderWidth: 1,
    padding: theme.dialogPadding,
  },
  zoneClosed: {
    opacity: theme.disabledOpacity,
  },
  prompt: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  hint: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.dialogGap,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    padding: theme.dialogPadding,
  },
  details: {
    flex: 1,
    gap: theme.captionGap,
  },
  name: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  meta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  retry: {
    color: theme.destructive,
    fontSize: theme.labelSize,
  },
  track: {
    height: theme.captionGap,
    backgroundColor: theme.border,
    borderRadius: theme.radiusMedium,
    overflow: 'hidden',
  },
  fill: {
    height: theme.captionGap,
    backgroundColor: theme.foreground,
  },
})

export function readByteLabel(byteCount: number): string {
  const byteStep = 1024
  const isUnderAKilobyte = byteCount < byteStep

  if (isUnderAKilobyte) {
    return `${byteCount} B`
  }

  const kilobytes = byteCount / byteStep
  const isUnderAMegabyte = kilobytes < byteStep

  if (isUnderAMegabyte) {
    const roundedKilobytes = Math.round(kilobytes)

    return `${roundedKilobytes} KB`
  }

  const megabytes = kilobytes / byteStep
  const roundedMegabytes = Math.round(megabytes)

  return `${roundedMegabytes} MB`
}

function readProgressWidth(progress: number): `${number}%` {
  return `${progress}%`
}

function pickZoneLook(isDisabled: boolean) {
  const isZoneClosed = isDisabled

  if (isZoneClosed) {
    return [looks.zone, looks.zoneClosed]
  }

  return looks.zone
}
