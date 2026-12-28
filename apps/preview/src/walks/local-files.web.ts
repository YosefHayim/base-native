import { cutSound } from './cut-sound.web'
import {
  type FileChoice,
  type FileFacts,
  MOST_TEXT_BYTES,
  readEnding,
  readFileKind,
  type SentFile,
  splitIntoPages,
} from './file-rules'
import type { KeptPart } from './sound-rules'
import { readSound } from './sound-wave'

// A file is opened from this computer and stays on it.
export const localFiles = {
  // Nothing when somebody changes their mind.
  choose(choice: FileChoice): Promise<readonly FileFacts[]> {
    const input = document.createElement('input')

    input.type = 'file'
    input.multiple = true
    input.hidden = true

    if (choice == 'photo') {
      input.accept = 'image/*,video/*'
    }

    // Safari forgets a field that isn't on the page.
    document.body.append(input)

    return new Promise(function waitForChoice(finish) {
      input.addEventListener('change', function readChosen() {
        finish([...(input.files ?? [])])
        input.remove()
      })
      input.addEventListener('cancel', function chooseNothing() {
        finish([])
        input.remove()
      })
      input.click()
    })
  },

  async open(file: FileFacts, id: string): Promise<SentFile> {
    if (file instanceof Blob == false) {
      throw new Error(`${file.name} is not a file of this browser.`)
    }

    const address = URL.createObjectURL(file)
    const sentFile: SentFile = {
      id,
      kind: readFileKind(file),
      name: file.name,
      ending: readEnding(file.name),
      byteCount: file.size,
      address,
    }

    if (sentFile.kind == 'text') {
      return { ...sentFile, ...(await readFirstPages(file)) }
    }

    if (sentFile.kind == 'photo') {
      return addPhotoShape(sentFile)
    }

    if (sentFile.kind == 'video') {
      return addVideoStill(sentFile)
    }

    if (sentFile.kind == 'voice') {
      const sound = await readSound(file)

      if (sound == null) {
        return { ...sentFile, kind: 'other' }
      }

      return { ...sentFile, ...sound }
    }

    return sentFile
  },

  // The rest of the note is not in the new file, so nobody can hear it later or
  // see it in the wave.
  async cutNote(note: SentFile, part: KeptPart): Promise<SentFile | null> {
    const sound = await cutSound(note.address, part)

    if (sound == null) {
      return null
    }

    const keptWave = await readSound(sound)

    if (keptWave == null) {
      return null
    }

    return {
      ...note,
      ...keptWave,
      name: sound.name,
      ending: readEnding(sound.name),
      byteCount: sound.size,
      address: URL.createObjectURL(sound),
    }
  },

  // The browser keeps a file in its memory until its address is given back.
  release({ address, picture }: SentFile) {
    URL.revokeObjectURL(address)

    if (picture != null) {
      URL.revokeObjectURL(picture)
    }
  },

  save({ address, name }: SentFile) {
    const link = document.createElement('a')

    link.href = address
    link.download = name
    link.click()
  },

  async saveText(name: string, text: string) {
    const address = URL.createObjectURL(new Blob([text]))
    const link = document.createElement('a')

    link.href = address
    link.download = name
    link.click()
    // The browser still reads the text right after the press.
    setTimeout(URL.revokeObjectURL, KEEPS_TEXT_MILLISECONDS, address)
  },
}

const KEEPS_TEXT_MILLISECONDS = 10_000

// Only the start of a long text is read. A letter that was cut in half at its
// end is left out.
async function readFirstPages(file: Blob) {
  const firstPart = await file.slice(0, MOST_TEXT_BYTES).arrayBuffer()
  const text = new TextDecoder().decode(firstPart, { stream: true })
  const { pages, isFirstPart } = splitIntoPages(text)

  return { pages, isFirstPart: isFirstPart || file.size > MOST_TEXT_BYTES }
}

// Not every browser can draw every photo, such as one in HEIC. It then goes as
// a file.
async function addPhotoShape(file: SentFile): Promise<SentFile> {
  const photo = new Image()

  photo.src = file.address

  try {
    await photo.decode()
  } catch {
    return { ...file, kind: 'other' }
  }

  return {
    ...file,
    picture: file.address,
    width: photo.naturalWidth,
    height: photo.naturalHeight,
  }
}

const STILL_AT_SECONDS = 0.1
const LONGEST_WAIT_MILLISECONDS = 5000

async function addVideoStill(file: SentFile): Promise<SentFile> {
  const video = document.createElement('video')

  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  video.src = file.address

  const isPlayable = await waitForVideo(video, 'loadeddata')

  if (isPlayable == false) {
    return { ...file, kind: 'other' }
  }

  const shape = { width: video.videoWidth, height: video.videoHeight }

  video.currentTime = STILL_AT_SECONDS
  await waitForVideo(video, 'seeked')

  const picture = await photographVideo(video)

  // Lets go of the file, so its address can be given back later.
  video.removeAttribute('src')
  video.load()

  if (picture == null) {
    return { ...file, ...shape }
  }

  return { ...file, ...shape, picture: URL.createObjectURL(picture) }
}

function waitForVideo(
  video: HTMLVideoElement,
  moment: 'loadeddata' | 'seeked',
): Promise<boolean> {
  return new Promise(function wait(finish) {
    const waiting = setTimeout(function giveUp() {
      finish(false)
    }, LONGEST_WAIT_MILLISECONDS)

    video.addEventListener(
      moment,
      function isThere() {
        clearTimeout(waiting)
        finish(true)
      },
      { once: true },
    )
    video.addEventListener(
      'error',
      function cannotPlay() {
        clearTimeout(waiting)
        finish(false)
      },
      { once: true },
    )
  })
}

export function photographVideo(video: HTMLVideoElement): Promise<Blob | null> {
  const canvas = document.createElement('canvas')

  canvas.width = video.videoWidth
  canvas.height = video.videoHeight
  canvas.getContext('2d')?.drawImage(video, 0, 0)

  return new Promise(function develop(finish) {
    canvas.toBlob(finish, 'image/jpeg', 0.9)
  })
}
