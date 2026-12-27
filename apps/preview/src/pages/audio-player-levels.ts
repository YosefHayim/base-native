// Stand-ins for the loudness an app reads from its own sound files.

// Uneven but always the same, so a page built ahead of time matches.
function pickUneven(moment: number): number {
  const spread = Math.sin(moment * 12.9898) * 43_758.5453

  return spread - Math.floor(spread)
}

function mixUneven(moment: number): number {
  const before = Math.floor(moment)
  const share = moment - before

  return pickUneven(before) * (1 - share) + pickUneven(before + 1) * share
}

// Speech: words close together, a breath after a sentence, and parts that are
// told more quietly than others.
export function drawSpeechLevels(count: number): number[] {
  return Array.from(Array(count).keys(), function drawWord(moment) {
    const word = pickUneven(moment)
    const sentence = mixUneven(moment / 9)
    const mood = mixUneven((moment / count) * 34 + 60)

    if (sentence < 0.14) {
      return 0.04
    }

    const loudness = (0.35 + word * 0.65) * (0.45 + sentence * 0.55)

    return Math.min(loudness * (0.12 + mood * 1.35), 1)
  })
}

// A song: a quiet beginning, two louder refrains and an end that fades.
export function drawSongLevels(count: number): number[] {
  return Array.from(Array(count).keys(), function drawBeat(moment) {
    const share = moment / count
    const beat = 0.45 + pickUneven(moment + 7) * 0.55
    const firstRefrain = Math.exp(-(((share - 0.34) / 0.08) ** 2))
    const secondRefrain = Math.exp(-(((share - 0.7) / 0.1) ** 2))
    const loudness = 0.45 + (firstRefrain + secondRefrain) * 0.55
    const beginning = Math.min(0.15 + share / 0.08, 1)
    const ending = Math.min((1 - share) / 0.12, 1)

    const phrase = 0.5 + mixUneven(moment / 11) * 0.7

    return Math.min(beat * loudness * phrase, 1) * beginning * ending
  })
}
