/**
 * One store for "today", the VP's decisions and the story mode, so the story layer can
 * drive the real prototype instead of showing pictures of it.
 */
import { create } from 'zustand'
import type { Day, Lever, VpDecision } from '../data/types'

export type Mode = 'explore' | 'annotate' | 'story'

/** A question asked from the home: a suggestion by id, or typed text matched to one. */
export type AskOpen = { q: string; id: string | null; typed: boolean }

interface State {
  day: Day
  decisions: VpDecision[]
  mode: Mode
  step: number
  openDealId: string | null
  /** The move the VP is shaping on the home. */
  openMoveId: string | null
  /** The question whose answer is open in the side panel. */
  openAsk: AskOpen | null
  /** Moves where the VP asked the rep to confirm the evidence first, keyed by deal. */
  asked: Record<string, Day>
  activeNote: string | null
  /** The focused view: just the number, the brief and what needs the VP, like the app's Focus Mode. */
  focus: boolean
  toast: { id: number; text: string; undo?: () => void } | null
  setDay: (day: Day) => void
  setMode: (mode: Mode) => void
  setStep: (step: number) => void
  openDeal: (id: string | null) => void
  openMove: (id: string | null) => void
  askAbout: (a: AskOpen | null) => void
  askFirst: (dealId: string, who: string) => void
  setActiveNote: (id: string | null) => void
  setFocus: (on: boolean) => void
  decide: (d: { dealId: string; lever: Lever; reason: string; shaped?: string[] }) => void
  undoDecision: (dealId: string) => void
  setDecisions: (d: VpDecision[]) => void
  showToast: (text: string, undo?: () => void) => void
  clearToast: () => void
}

export const useStore = create<State>((set, get) => ({
  day: 35,
  decisions: [],
  mode: 'explore',
  step: 0,
  openDealId: null,
  openMoveId: null,
  openAsk: null,
  asked: {},
  activeNote: null,
  focus: false,
  toast: null,
  setDay: (day) => set({ day, openAsk: null }),
  // The story walks the full home, so it always leaves the focused view.
  setMode: (mode) =>
    set(mode === 'story' ? { mode, activeNote: null, focus: false } : { mode, activeNote: null }),
  setStep: (step) => set({ step }),
  openDeal: (openDealId) => set({ openDealId }),
  // One side panel at a time: a move or an answer.
  openMove: (openMoveId) => set(openMoveId ? { openMoveId, openAsk: null } : { openMoveId }),
  askAbout: (openAsk) => set(openAsk ? { openAsk, openMoveId: null } : { openAsk }),
  askFirst: (dealId, who) => {
    set((s) => ({ asked: { ...s.asked, [dealId]: s.day }, openMoveId: null }))
    get().showToast(`Asked ${who}. I’ll bring this back when they reply.`, () =>
      set((s) => ({
        asked: Object.fromEntries(Object.entries(s.asked).filter(([k]) => k !== dealId)),
        toast: null,
      })),
    )
  },
  setActiveNote: (activeNote) => set({ activeNote }),
  setFocus: (focus) => set({ focus }),
  decide: ({ dealId, lever, reason, shaped }) => {
    const day = get().day
    set((s) => ({
      openMoveId: null,
      decisions: [
        ...s.decisions.filter((d) => d.dealId !== dealId),
        { dealId, lever, reason, day, ...(shaped?.length ? { shaped } : {}) },
      ],
    }))
    get().showToast('Sent. Decision logged with your reason.', () => get().undoDecision(dealId))
  },
  undoDecision: (dealId) =>
    set((s) => ({ decisions: s.decisions.filter((d) => d.dealId !== dealId), toast: null })),
  setDecisions: (decisions) => set({ decisions, asked: {} }),
  showToast: (text, undo) => set({ toast: { id: Date.now(), text, undo } }),
  clearToast: () => set({ toast: null }),
}))
