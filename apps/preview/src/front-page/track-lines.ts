export const FIRST_TRACK_WIDTH = 36
export const FIRST_LINE_NUMBER = 235
export const CHANGED_LINE_NUMBER = 236

// The lines of switch.tsx that decide its size, as they stand in the kit.
export function writeTrackLines(trackWidth: number) {
  return [
    '',
    `const TRACK_WIDTH = ${trackWidth}`,
    'const TRACK_HEIGHT = 20',
    'const THUMB_SIDE = 16',
    '',
    'function createStyles(design: Design) {',
    '  const styles = StyleSheet.create({',
    '    track: {',
    "      overflow: 'hidden',",
    '      backgroundColor: design.emptyControl,',
    '    },',
  ]
}
