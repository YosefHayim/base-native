# base-native

Local only. There is no GitHub repo and no npm package yet.

The controls live in `packages/ui`. The gallery lives in `apps/preview`.

```bash
pnpm install
pnpm dev
```

The gallery serves on http://127.0.0.1:8090.

Sidebar groups match the shadcn docs shape: Sections, then Components. On the web, the bordered frame is an iframe of `/preview/button` (and the other preview routes). On a phone, that same frame renders the native control.

The benchmark page times `requestAnimationFrame` gaps on the JavaScript thread of this machine. It does not time the GPU, the UI thread, or a phone.
