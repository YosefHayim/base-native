import {
  Toast,
  ToastAction,
  ToastDescription,
  ToastTitle,
} from 'base-native/toast'

import copy from '@/copy/toast.json'

import { createPlayground } from '../playground-section/playground'

const stageWidth = { width: 320, maxWidth: '100%' } as const

function handlePress() {}

export const toastPlayground = createPlayground({
  control: Toast,
  apiRows: copy.api,
  importsByPath: {
    'base-native/toast': { Toast, ToastAction, ToastDescription, ToastTitle },
  },
  start: (
    <Toast style={stageWidth}>
      <ToastTitle>{copy.defaultTitle}</ToastTitle>
      <ToastDescription>{copy.defaultDescription}</ToastDescription>
      <ToastAction onPress={handlePress}>{copy.action}</ToastAction>
    </Toast>
  ),
  leavesOut: ['toastId'],
})
