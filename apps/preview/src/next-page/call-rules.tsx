const rules = [
  '#next-call{position:absolute;inset:0}',
  '.next-own{width:100%;height:100%;object-fit:cover;background:#111113}',
  '.next-own[data-mirrored=true]{transform:scaleX(-1)}',

  // Breathing and the small movements of a head.
  '@keyframes next-breathe{0%,100%{transform:scale(1.03) translate(0,0) rotate(0deg)}30%{transform:scale(1.045) translate(3px,-3px) rotate(.5deg)}65%{transform:scale(1.035) translate(-3px,1px) rotate(-.4deg)}}',
  '.next-noa{position:absolute;inset:0;display:flex;animation:next-breathe 5.5s ease-in-out infinite}',
  '.next-noa>div{flex:1}',

  '#next-voice{position:absolute;top:190px;left:38%;translate:-50% 0;display:flex;align-items:center;gap:4px;margin:0;padding:6px 14px;border-radius:99px;background:#000a;color:#fff;font:500 15px var(--site-font);white-space:nowrap}',
  '#next-voice i{width:4px;height:16px;border-radius:2px;background:#4ade80;animation:next-voice .7s ease-in-out infinite alternate}',
  '#next-voice i:nth-of-type(2){animation-delay:-.45s}',
  '#next-voice i:nth-of-type(3){animation-delay:-.2s;margin-right:6px}',
  '@keyframes next-voice{from{scale:1 .3}to{scale:1 1}}',

  '#next-camera{position:absolute;left:14px;bottom:162px;display:grid;justify-items:start;gap:6px;max-width:230px}',
  '#next-camera button{height:52px;padding:0 20px;border:1px solid #ffffff55;border-radius:99px;background:#000b;color:#fff;font:600 17px var(--site-font);cursor:pointer;backdrop-filter:blur(8px)}',
  '#next-camera button:hover{background:#000}',
  '#next-camera button:focus-visible{outline:3px solid #fff;outline-offset:2px}',
  '#next-camera p{margin:0;padding:4px 10px;border-radius:12px;background:#000b;color:#fff;font:400 13px/17px var(--site-font)}',

  '@media (prefers-reduced-motion:reduce){.next-noa{animation:none}}',
].join('')

export function CallRules() {
  return <style>{rules}</style>
}
