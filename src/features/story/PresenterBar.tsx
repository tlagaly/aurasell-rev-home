import { useState } from 'react'
import { useStore } from '../../state/store'

type Mode = 'story' | 'annotate' | 'explore'

const MODES: { id: Mode; label: string; key: string }[] = [
  { id: 'story', label: 'Story', key: 'S' },
  { id: 'annotate', label: 'Notes', key: 'N' },
  { id: 'explore', label: 'Explore', key: 'E' },
]

/**
 * The presenter's switch, floating over the prototype. It is styled like a sticky note on top
 * of the screen (warm yellow, monospace, dashed edge) so nobody mistakes it for Aurasell UI.
 * It can fold down to a small tab when the screen needs to speak for itself.
 * Bottom center belongs to the product's toasts, so it sits bottom left.
 */
export function PresenterBar() {
  const mode = useStore((s) => s.mode)
  const setMode = useStore((s) => s.setMode)
  const [folded, setFolded] = useState(false)

  // Bottom left, just past the app nav (and the story rail), clear of the product's own toasts.
  const shell = `fixed bottom-4 z-[60] ${mode === 'story' ? 'left-[456px]' : 'left-[76px]'} rounded-full border border-dashed border-[#1a1a1a]/40 bg-[#ffe680] font-mono text-[#1a1a1a] shadow-[0_6px_24px_rgb(0_0_0/0.25)]`

  if (folded)
    return (
      <button
        type="button"
        onClick={() => setFolded(false)}
        aria-label="Show presenter controls"
        className={`${shell} px-3 py-1 text-[11px] font-semibold tracking-[0.08em] uppercase hover:bg-[#ffdb4d]`}
      >
        Presenter
      </button>
    )

  return (
    <div
      role="toolbar"
      aria-label="Presenter controls, not part of the product"
      className={`${shell} flex items-center gap-2 py-1 pr-1 pl-3`}
    >
      <span className="text-[10.5px] leading-tight">
        <span className="block font-semibold tracking-[0.08em] uppercase">Presenter</span>
        <span className="block text-[#1a1a1a]/70">not in the product</span>
      </span>
      <span className="mx-1 h-6 w-px bg-[#1a1a1a]/20" aria-hidden />
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={mode === m.id}
          onClick={() => setMode(m.id)}
          title={`${m.label} (${m.key})`}
          className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors duration-[var(--dur-fast)] ${
            mode === m.id ? 'bg-[#1a1a1a] text-[#ffe680]' : 'hover:bg-[#1a1a1a]/10'
          }`}
        >
          {m.label}
          <span className={`ml-1.5 text-[10px] ${mode === m.id ? 'opacity-70' : 'opacity-50'}`}>
            {m.key}
          </span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => setFolded(true)}
        aria-label="Fold presenter controls"
        title="Fold"
        className="grid h-7 w-7 place-items-center rounded-full text-[14px] hover:bg-[#1a1a1a]/10"
      >
        –
      </button>
    </div>
  )
}
