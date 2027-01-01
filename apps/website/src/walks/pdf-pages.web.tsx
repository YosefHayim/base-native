import type { PdfPagesProps } from './pdf-pages'

// Every browser on a computer can show a PDF by itself.
export function PdfPages({ address, name }: PdfPagesProps) {
  return <iframe src={address} style={looks.pages} title={name} />
}

const looks = {
  pages: {
    width: '100%',
    height: 560,
    border: 0,
    borderRadius: 16,
  },
}
