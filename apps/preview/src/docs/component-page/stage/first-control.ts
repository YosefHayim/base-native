import type { DrawnElement } from '@/docs/playground-section/drawing'

export interface FirstControl {
  follow: (tellFollower: () => void) => () => void
  readPartId: () => string | null
  claim: (partId: string, control: DrawnElement) => void
  release: (partId: string) => void
}

// An example can show several of its control, such as a list of switches. The
// first one on the stage is the one whose words and state the settings show.
export function createFirstControl(
  onShow: (control: DrawnElement) => void,
): FirstControl {
  const followers = createFollowers()
  let firstPartId: string | null = null

  return {
    follow: followers.follow,
    readPartId: function readPartId() {
      return firstPartId
    },
    claim: function claim(partId, control) {
      if (firstPartId == null) {
        firstPartId = partId
        followers.tell()
      }

      if (firstPartId == partId) {
        onShow(control)
      }
    },
    release: function release(partId) {
      if (firstPartId == partId) {
        firstPartId = null
        followers.tell()
      }
    },
  }
}

export interface ShownControl {
  follow: (tellFollower: () => void) => () => void
  read: () => DrawnElement | null
  show: (control: DrawnElement) => void
}

// What the example gives its control right now. The settings start there.
export function createShownControl(): ShownControl {
  const followers = createFollowers()
  let shownControl: DrawnElement | null = null

  return {
    follow: followers.follow,
    read: function read() {
      return shownControl
    },
    show: function show(control) {
      if (hasSameSimpleProps(shownControl, control) == false) {
        shownControl = control
        followers.tell()
      }
    },
  }
}

function createFollowers() {
  const followers = new Set<() => void>()

  return {
    follow: function follow(tellFollower: () => void) {
      followers.add(tellFollower)

      return function stopFollowing() {
        followers.delete(tellFollower)
      }
    },
    tell: function tell() {
      for (const tellFollower of followers) {
        tellFollower()
      }
    },
  }
}

// Handlers and lists are new with every drawing, and the panel shows neither.
function hasSameSimpleProps(
  shownControl: DrawnElement | null,
  nextControl: DrawnElement,
) {
  if (shownControl == null) {
    return false
  }

  const shownProps = Object.entries(shownControl.props).filter(isSimple)
  const nextProps = Object.entries(nextControl.props).filter(isSimple)

  return JSON.stringify(shownProps) == JSON.stringify(nextProps)
}

function isSimple([, propValue]: [string, unknown]) {
  return typeof propValue != 'object' && typeof propValue != 'function'
}
