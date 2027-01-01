import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fn, waitFor, within } from 'storybook/test'
import {
  findInFront,
  isGoneFromFront,
  pressInFront,
  rememberFileAddresses,
} from '@/stories/steps/walk-steps'
import { MOST_BYTES } from '@/walks/file-rules'
import { MessagesWalk } from '@/walks/messages-walk'

const meta = {
  title: 'Walk through files in a message',
  component: MessagesWalk,
  args: {
    startsAt: 'conversation',
    insets: { top: 0, bottom: 0 },
    movesLike: 'iphone',
    onAwayChange: fn(),
    onLightSignsChange: fn(),
  },
  decorators: [
    function inAPhone(ShowStory) {
      return (
        <View style={styles.phone}>
          <ShowStory />
        </View>
      )
    },
  ],
} satisfies Meta<typeof MessagesWalk>

export default meta

type Story = StoryObj<typeof meta>
type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function drawPhoto(name: string, color: string) {
  const canvas = document.createElement('canvas')

  canvas.width = 640
  canvas.height = 480

  const pen = canvas.getContext('2d')

  if (pen != null) {
    pen.fillStyle = color
    pen.fillRect(0, 0, 640, 480)
  }

  const photo = await new Promise<Blob | null>(function develop(finish) {
    canvas.toBlob(finish, 'image/jpeg')
  })

  return new File([photo ?? ''], name, { type: 'image/jpeg' })
}

function carry(files: readonly File[]) {
  const transfer = new DataTransfer()

  for (const file of files) {
    transfer.items.add(file)
  }

  return transfer
}

async function dropFiles(step: PlayStep, files: readonly File[]) {
  const field = await findInFront(step, 'textbox', 'Message')
  const drag = { bubbles: true, cancelable: true, dataTransfer: carry(files) }

  field.dispatchEvent(new DragEvent('dragover', drag))
  await expect(
    await step.canvas.findByText('Drop it to add it'),
  ).toBeInTheDocument()

  field.dispatchEvent(new DragEvent('drop', drag))
}

async function sendPhotos(step: PlayStep) {
  const { args } = step
  const photos = [
    await drawPhoto('blue.jpg', 'navy'),
    await drawPhoto('red.jpg', 'tomato'),
  ]

  await dropFiles(step, photos)
  await pressInFront(step, 'Remove red.jpg')
  await pressInFront(step, 'Send')

  await pressInFront(step, 'Open photo, blue.jpg')
  await findInFront(step, 'img', 'blue.jpg')
  await expect(args.onLightSignsChange).toHaveBeenLastCalledWith(true)

  await pressInFront(step, 'Close')
  await expect(args.onLightSignsChange).toHaveBeenLastCalledWith(false)
  await isGoneFromFront(step, 'button', /red.jpg/)
  await expect(
    await findInFront(step, 'button', /^You, .*: Photo$/),
  ).toBeVisible()
}

export const PhotoGoesOutAndOpensLarge: Story = { play: sendPhotos }

async function sendAndGetAnAnswer(step: PlayStep) {
  await dropFiles(step, [await drawPhoto('blue.jpg', 'navy')])
  await waitFor(async function photoIsReady() {
    await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
  })
  await pressInFront(step, 'Send')

  await findInFront(step, 'button', '❤️ 1')
  await findInFront(step, 'button', /^Noa Levi, .*: Oh, I like this one$/)

  await pressInFront(step, /^Noa Levi, .*: Oh, I like this one$/)
  await pressInFront(step, 'React: Funny')
  await pressInFront(step, '😂 1, yours')
  await isGoneFromFront(step, 'button', '😂 1, yours')
}

export const PhotoGetsAHeartAndAnAnswer: Story = { play: sendAndGetAnAnswer }

async function pasteAndRead(step: PlayStep) {
  const field = await findInFront(step, 'textbox', 'Message')
  const list = new File(['Cobalt blue\nAsh glaze'], 'glazes.txt', {
    type: 'text/plain',
  })

  field.dispatchEvent(
    new ClipboardEvent('paste', {
      bubbles: true,
      cancelable: true,
      clipboardData: carry([list]),
    }),
  )

  await step.userEvent.type(field, 'The list')
  await waitFor(async function fileIsReady() {
    await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
  })
  await pressInFront(step, 'Send')
  await pressInFront(step, 'glazes.txt, TXT, 21 B')

  await expect(await step.canvas.findByText(/Ash glaze/)).toBeVisible()
  await pressInFront(step, 'Back')
  await expect(
    await findInFront(step, 'button', /^You, .*: The list$/),
  ).toBeVisible()
}

export const PastedListOpensAsAPage: Story = { play: pasteAndRead }

async function refuseWithWords(step: PlayStep) {
  await dropFiles(step, [new File(['boo'], 'setup.exe')])

  const note = await findInFront(step, 'alert')

  await expect(note).toHaveTextContent(
    "setup.exe: a chat doesn't send programs",
  )
  await expect(await findInFront(step, 'button', 'Send')).toBeDisabled()
  await pressInFront(step, 'Close this note')
  await expect(within(step.canvasElement).queryByRole('alert')).toBeNull()
}

export const ProgramIsRefusedWithAReason: Story = { play: refuseWithWords }

async function refuseTooLarge(step: PlayStep) {
  const film = new File(['a film'], 'long-film.mp4', { type: 'video/mp4' })

  // As large as one that nobody wants to wait for in a test.
  Object.defineProperty(film, 'size', { value: MOST_BYTES + 1 })

  const field = await findInFront(step, 'textbox', 'Message')
  const transfer = { types: ['Files'], files: [film] }
  const paste = new Event('paste', { bubbles: true, cancelable: true })

  Object.defineProperty(paste, 'clipboardData', { value: transfer })
  field.dispatchEvent(paste)

  await expect(await findInFront(step, 'alert')).toHaveTextContent(
    'long-film.mp4: larger than 100 MB. Send a shorter one or a link.',
  )
  await expect(await findInFront(step, 'button', 'Send')).toBeDisabled()
}

export const AFileTooLargeIsRefusedWithAReason: Story = {
  play: refuseTooLarge,
}

function ClosableWalk(args: PlayStep['args']) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <View style={styles.phone}>
      <Pressable
        role="button"
        onPress={function close() {
          setIsOpen(false)
        }}
      >
        <Text>Close the app</Text>
      </Pressable>
      {isOpen && <MessagesWalk {...args} />}
    </View>
  )
}

async function letGoOfFiles(step: PlayStep) {
  const released = fn()
  const release = URL.revokeObjectURL
  const open = URL.createObjectURL
  const opened: string[] = []

  URL.revokeObjectURL = released
  URL.createObjectURL = function rememberAddress(file) {
    const address = open.call(URL, file)

    opened.push(address)

    return address
  }

  try {
    await dropFiles(step, [
      await drawPhoto('blue.jpg', 'navy'),
      await drawPhoto('red.jpg', 'tomato'),
    ])
    await findInFront(step, 'button', 'Remove red.jpg')
    await waitFor(async function photosAreReady() {
      await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
    })
    await pressInFront(step, 'Close the app')
    await expect(opened).toHaveLength(2)

    for (const address of opened) {
      await expect(released).toHaveBeenCalledWith(address)
    }
  } finally {
    URL.revokeObjectURL = release
    URL.createObjectURL = open
  }
}

export const NothingStaysWhenTheAppCloses: Story = {
  render: ClosableWalk,
  play: letGoOfFiles,
}

const files = rememberFileAddresses()

async function removeAPhoto(step: PlayStep) {
  await dropFiles(step, [
    await drawPhoto('blue.jpg', 'navy'),
    await drawPhoto('red.jpg', 'tomato'),
  ])
  await waitFor(async function photosAreReady() {
    await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
  })
  await pressInFront(step, 'Remove red.jpg')
  await waitFor(async function onlyOneIsLetGo() {
    await expect(files.released).toContain(files.opened[1]?.address)
  })
  await expect(files.released).not.toContain(files.opened[0]?.address)
}

export const ARemovedPhotoIsLetGo: Story = {
  beforeEach: files.start,
  play: removeAPhoto,
}

let finishDrawing = function notAskedYet() {}

export const APhotoRemovedWhileItOpensIsLetGo: Story = {
  beforeEach() {
    const giveAddressesBack = files.start()
    const realDecode = Image.prototype.decode

    Image.prototype.decode = function decodeLater() {
      return new Promise<void>(function wait(finish) {
        finishDrawing = finish
      })
    }

    return function giveBack() {
      Image.prototype.decode = realDecode
      giveAddressesBack()
    }
  },
  play: async function finishLater(step) {
    await dropFiles(step, [await drawPhoto('blue.jpg', 'navy')])
    await pressInFront(step, 'Remove blue.jpg')
    await expect(files.released).toEqual([])
    finishDrawing()
    await waitFor(async function itIsLetGo() {
      await expect(files.released).toContain(files.opened[0]?.address)
    })
  },
}

const MEGABYTE = 1024 * 1024

function openLongText(text: string) {
  return async function openIt(step: PlayStep) {
    await dropFiles(step, [
      new File([text], 'kiln.log', { type: 'text/plain' }),
    ])
    await waitFor(async function fileIsReady() {
      await expect(await findInFront(step, 'button', 'Send')).toBeEnabled()
    })
    await pressInFront(step, 'Send')

    await pressInFront(step, /^kiln.log, LOG/)

    const partNote = await step.canvas.findByText(/first part/, undefined, {
      timeout: 8000,
    })

    // The page of the file fades in.
    await waitFor(async function fileIsSeen() {
      await expect(partNote).toBeVisible()
    })
    await pressInFront(step, 'Back')
  }
}

export const ATextOfOneEndlessLineOpens: Story = {
  play: openLongText('x'.repeat(9 * MEGABYTE)),
}

export const ATextOfManyShortLinesOpens: Story = {
  play: openLongText('1240 C\n'.repeat((15 * MEGABYTE) / 7)),
}

const styles = StyleSheet.create({
  phone: {
    width: 390,
    height: 760,
  },
})
