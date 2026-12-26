import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from 'base-native/alert-dialog'
import { Item, ItemContent, ItemTitle } from 'base-native/item'

import copy from '@/copy/alert-dialog.json'

import { createPlayground } from '../playground-section/playground'

export const alertDialogPlayground = createPlayground({
  control: AlertDialog,
  apiRows: copy.api,
  importsByPath: {
    'base-native/alert-dialog': {
      AlertDialog,
      AlertDialogAction,
      AlertDialogCancel,
      AlertDialogContent,
      AlertDialogDescription,
      AlertDialogFooter,
      AlertDialogHeader,
      AlertDialogTitle,
      AlertDialogTrigger,
    },
    'base-native/item': { Item, ItemContent, ItemTitle },
  },
  start: (
    <AlertDialog>
      <AlertDialogTrigger>
        <Item variant="outline">
          <ItemContent>
            <ItemTitle>{copy.trigger}</ItemTitle>
          </ItemContent>
        </Item>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{copy.dialogTitle}</AlertDialogTitle>
          <AlertDialogDescription>
            {copy.dialogDescription}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{copy.cancel}</AlertDialogCancel>
          <AlertDialogAction variant="destructive">
            {copy.action}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
  // Left closed, the code would hold a state it never reads.
  leavesOut: ['open'],
  alsoTries: [
    'AlertDialogContent size',
    'AlertDialogContent layout',
    'AlertDialogAction variant',
  ],
})
