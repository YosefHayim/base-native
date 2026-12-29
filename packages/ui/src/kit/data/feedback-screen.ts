interface Feedback {
  // From 0, awful, to 100, great. Null when nobody moved the face.
  mood: number | null
  message: string
}

// Send it to your own server here.
export async function sendFeedback(_feedback: Feedback) {}
