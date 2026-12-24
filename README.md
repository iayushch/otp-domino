# React OTP Domino

An OTP screen where every digit stands on a glass domino. The right code knocks all six down, one after another, into a
Verified button. A wrong one stops at the second domino and turns red.

Built with React, TypeScript and GSAP.

## Run it

```bash
npm install
npm run dev
```

Try `482916` (right code) or any other six digits (wrong code, 3 tries).

## Use it in your project
Copy the `src/otp-domino/` folder, install `gsap`, then:

```tsx
import { OtpDomino } from './otp-domino'

<OtpDomino />
```

## How it works
The code field is a row of six glass dominoes standing in a channel cut into the card, with a steel ball held on a
catch at the head of the row. One real `<input autocomplete="one-time-code">` sits over the row, so typing, pasting,
phone autofill and screen readers all work as usual.

- **Opening:** six tiles stand a little off their marks and the ball waits on its catch. Nothing moves until a figure
  goes in.
- **Typing:** each figure lifts its tile, squares it up over its mark and sets it down with the figure on its face.
  The line in the channel lights up to it. Delete lets the tile go back off its mark.
- **Checking:** the field lets go of focus (a phone keyboard leaves) and a light runs the line under the row on
  every beat until the answer is in; each tile lifts off its mark as the light passes under it and the ball tugs
  at its catch. The wait looks the same for every code.
- **Right code:** the catch lets go and the ball strikes. Each tile knocks down the next and turns green as it is
  hit. When only the last one stands, the view rises over the row; its landing presses the stack flat, tile by tile, into one slab,
  and by the time the view looks straight down the slab is a green button in its channel, with a tick that draws
  itself. The card then closes round the button.
- **Wrong code:** the same swing, but the first tile only gets as far as the second: it stops there, leaning, and the
  row turns red on that frame. The second rocks and stays up. Then the first tile tips back, and the figures go one
  by one, last one first. The rejected code is shown struck through in the status line.

Out of the box it uses the mock in `service.ts`: `482916` is accepted, any other code is refused (3 tries).

## Connect your API
```tsx
<OtpDomino
  destination="+91 98••• ••821"
  verify={async (code) => {
    const res = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    })
    const data = await res.json()
    // a thrown error shows "Couldn't check the code · Try again" and keeps the code
    return { ok: data.ok, attemptsLeft: data.attemptsLeft }
  }}
  resend={async () => {
    await fetch('/api/otp/resend', { method: 'POST' })
  }}
  onFeedback={(kind) => navigator.vibrate?.(kind === 'success' ? [12, 60, 18] : [30, 50, 30])}
  onContinue={() => router.push('/home')}
/>
```

## Props
| Prop | Default | |
| --- | --- | --- |
| `verify(code)` | mock | Returns `Promise<{ ok: boolean; attemptsLeft: number }>`. A rejected promise offers a retry. |
| `resend()` | mock | Sends a new code. Restarts the countdown and gives the tries back. |
| `destination` | `+91 98••• ••821` | Where the code was sent, shown under the title. |
| `attempts` | `3` | Tries a code gets. Keep it equal to your server's limit. |
| `resendAfter` | `30` | Seconds before a new code can be requested. |
| `theme` | `'light'` | `'light'` (white ceramic) or `'dark'`. |
| `accent` | `#4C7DFF` | The tint of the glass while a code is entered and checked. Any CSS colour. |
| `sound` | `true` | Small sounds: a note per figure, a glass clack per tile. |
| `onResult(result)` | | Fires the moment the server answers. |
| `onFeedback(kind)` | | Fires on the frame the last tile lands (`'success'`) or the first tile is stopped (`'error'`). |
| `onVerified(code)` | | Fires once the row is a button. Navigate from here, so the animation is never cut off. |
| `onContinue()` | starts over | The button the row becomes. |
| `autoFocus` | `false` | Focus the field on mount. |

Through a `ref`: `focus()`, `paste(text)`, `typeDigit(digit)`, `backspace()`, `submit()`, `reset()`.

## Good to know
- Accessible: one labelled input (`inputMode="numeric"`, `autocomplete="one-time-code"`), status messages read out
  by screen readers, `aria-busy` while checking, `aria-invalid` after a wrong code. The picture is decoration; the
  button the row becomes is a real `<button>`.
- The answer is shown when the first tile reaches the second, about half a second after it arrives: until then a
  right and a wrong code look the same. `onResult` fires at once, so your app never waits for the picture.
- The input lets go of focus while the code is checked and takes it back after a wrong code. iOS Safari only
  reopens the keyboard on a tap; inside a native shell it returns by itself.
- `prefers-reduced-motion` keeps every state and skips the movement.
- The card keeps the room it opened with: when it closes round the button it shrinks inside that box, so nothing
  around it on your page moves.
- Pasting a whole SMS works: the code is picked out of the text.
- Colours are CSS variables on `.dmn` in `otp-domino.css` (`--dmn-tint`, `--dmn-ok`, `--dmn-err`, `--dmn-page`, …).
- How it is drawn: the tiles are real slabs in a small 3D world (`layout.ts`). `rig.ts` holds a few plain numbers
  (each tile's place, turn and tip, the ball's angle, the camera) and one `draw()` that looks at that world
  through a camera and writes a matrix per face into one SVG, so it stays sharp at any size. While the row runs,
  every tile's angle follows from one clock: a struck tile turns freely until its top edge meets the next, then
  rides on that tile's face (`chain` in `layout.ts`). `choreography.ts` tweens the numbers. No images, no WebGL.
- Two packages only: React and GSAP.

---

Made by [@starloom.in](https://instagram.com/starloom.in). Leave a ⭐ if you like it!
