const FONT = 'var(--site-font)'

const rules = [
  `#rows-below button{font-family:${FONT}}`,
  '#rows-below .next-line{margin-top:12px;font-size:18px;line-height:28px;color:var(--tm-mutedForeground);max-width:560px}',

  '#next-group-board{display:grid;grid-template-columns:260px minmax(0,1fr);gap:20px;margin-top:36px}',
  '#next-group-list{display:grid;gap:2px;align-content:start}',
  '#next-group-list button{display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 14px;border:0;border-radius:10px;background:transparent;color:var(--tm-foreground);font-size:16px;cursor:pointer}',
  '#next-group-list button b{font-weight:400;font-variant-numeric:tabular-nums;color:var(--tm-mutedForeground)}',
  '#next-group-list button:hover{background:var(--tm-accent)}',
  '#next-group-list button[aria-pressed=true]{background:var(--tm-foreground);color:var(--tm-background)}',
  '#next-group-list button[aria-pressed=true] b{color:var(--tm-background)}',
  '#next-group-part{min-width:0;display:grid;align-content:center;justify-items:center;padding:20px;border-radius:24px;background:var(--tm-secondary)}',
  '#next-group-part>div,#next-ask figure>div{width:100%;max-width:440px;justify-self:center;justify-content:center}',
  `#next-group-names a{color:inherit;text-decoration:none;font-family:${FONT}}`,
  '#next-group-names a:hover{color:var(--tm-foreground)}',
  // The template's screens paint their own parts with the color of the client.
  '#next-booking-phones{--yours:var(--tm-primary)}',
  '#next-group-names{display:flex;flex-wrap:wrap;gap:4px 18px;margin-top:20px;max-height:92px;overflow:auto;font-size:14px;line-height:24px;color:var(--tm-mutedForeground)}',

  '#next-ask{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:48px;align-items:center}',
  '#next-requests{display:grid;justify-items:start;gap:8px;margin-top:28px}',
  '#next-requests button{min-height:44px;padding:8px 16px;border:1px solid var(--tm-border);border-radius:12px;background:transparent;color:var(--tm-foreground);font-size:15px;text-align:start;cursor:pointer}',
  '#next-requests button[aria-pressed=true]{background:var(--tm-foreground);border-color:var(--tm-foreground);color:var(--tm-background)}',
  '#next-ask figure{margin:0;min-width:0;display:grid;gap:12px;padding:20px;border:1px solid var(--tm-border);border-radius:24px}',
  '#next-ask code{font-size:14px;padding:10px 14px;border-radius:10px;background:var(--tm-secondary)}',
  '#next-ask figcaption{font-size:13px;color:var(--tm-mutedForeground)}',

  '#next-booking{display:grid;gap:36px}',
  '#next-booking-words{display:grid;justify-items:start;gap:4px}',
  '#next-price{margin:14px 0!important;color:var(--tm-mutedForeground)}',
  '#next-price strong{font-size:36px;color:var(--tm-foreground);margin-inline-end:8px}',
  '#next-booking-phones{display:flex;justify-content:safe center;gap:28px;overflow-x:auto;padding-bottom:8px}',
  '#next-booking-phones>*{flex:none}',

  '@media (width < 860px){#next-group-board{grid-template-columns:minmax(0,1fr)}#next-group-list{display:flex;overflow-x:auto}#next-group-list button{flex:none;gap:10px}#next-group-part{padding:10px}#next-ask{grid-template-columns:minmax(0,1fr);gap:28px}}',
]

export function NextSectionRules() {
  return <style>{rules.join('')}</style>
}
