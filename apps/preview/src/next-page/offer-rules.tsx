const rules = [
  '#next-access{display:grid;grid-template-columns:minmax(0,1fr);gap:40px}',
  '#next-access-offer{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,440px);gap:72px;align-items:center}',
  '#next-access-words{display:grid;justify-items:start}',
  '#rows-below #next-access-price{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:12px;margin-top:32px;font-size:17px;line-height:26px;color:var(--tm-mutedForeground)}',
  '#next-access-price strong{font-size:72px;font-weight:600;line-height:76px;letter-spacing:-3px;color:var(--tm-foreground)}',
  '#rows-below #next-access-terms{margin:4px 0 24px;font-size:15px;line-height:22px;color:var(--tm-foreground);max-width:520px}',
  '#rows-below #next-access-state{margin-top:14px;font-size:14px;line-height:21px;color:var(--tm-mutedForeground);max-width:420px}',
  '#next-access-first{margin-top:40px}',
  '#rows-below #next-access-first h3{font-size:28px;font-weight:600;line-height:34px;letter-spacing:-.8px;color:var(--tm-foreground)}',

  '#next-first{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:72px;align-items:center;justify-content:center;max-width:1136px;padding-bottom:128px}',
  '#next-first-words{display:grid;justify-items:start}',
  '#next-first-parts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;width:100%;max-width:480px;margin:32px 0 0;padding:0;border:0}',
  '#rows-below #next-first-parts button{display:flex;align-items:center;justify-content:space-between;gap:10px;height:56px;padding:0 16px;border:1px solid var(--tm-border);border-radius:14px;background:transparent;color:var(--tm-foreground);font-size:16px;text-align:start;cursor:pointer;transition:background-color .2s,border-color .2s}',
  '#rows-below #next-first-parts button[aria-pressed=true]{background:var(--tm-secondary);border-color:var(--tm-foreground);font-weight:600}',
  // The command keeps the room of its longest form, so nothing below it moves.
  '#next-first-command{display:flex;align-items:center;min-height:76px;margin:20px 0 12px;max-width:100%}',
  '#next-first-phone{justify-self:center;min-height:650px}',

  '@media (width < 860px){#next-access-offer{grid-template-columns:minmax(0,1fr);gap:40px}#next-access-price strong{font-size:60px;line-height:64px}#next-first{grid-template-columns:minmax(0,1fr);gap:40px;padding-bottom:84px}}',
  '@media (width < 420px){#next-first-parts{grid-template-columns:minmax(0,1fr)}}',
  '@media (prefers-reduced-motion: reduce){#rows-below #next-first-parts button{transition:none}}',
]

export function OfferRules() {
  return <style>{rules.join('')}</style>
}
