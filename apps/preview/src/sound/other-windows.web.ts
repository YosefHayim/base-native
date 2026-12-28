let channel: BroadcastChannel | null = null

function openChannel() {
  channel ??= new BroadcastChannel('touchmade-sound')

  return channel
}

export function tellOtherWindows() {
  openChannel().postMessage('playing')
}

export function onOtherWindowPlays(stopPlaying: () => void) {
  openChannel().onmessage = stopPlaying
}
