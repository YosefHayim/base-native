// Turns the camera or the microphone off, and its light too.
export function stopStream(stream: MediaStream | null) {
  for (const track of stream?.getTracks() ?? []) {
    track.stop()
  }
}
