/**
 * One store for "today", the VP's decisions and the story mode, so the story layer can
 * drive the real prototype instead of showing pictures of it.
 */
import { create } from 'zustand'
import type { Day, Lever, VpDecision } from '../data/types'

export type Mode = 'explore' | 'annotate' | 'story'

interface State {
  day: Day
  decisions: VpDecision[]
  mode: Mode
  step: number
  openDealId: string | null
  activeNote: string | null
  toast: { id: number; text: string; undo?: () => void } | null
  setDay: (day: Day) => void
  setMode: (mode: Mode) => void
  setStep: (step: number) => void
  openDeal: (id: string | null) => void
  setActiveNote: (id: string | null) => void
  decide: (d: { dealId: string; lever: Lever; reason: string }) => void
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
  activeNote: null,
  toast: null,
  setDay: (day) => set({ day }),
  setMode: (mode) => set({ mode, activeNote: null }),
  setStep: (step) => set({ step }),
  openDeal: (openDealId) => set({ openDealId }),
  setActiveNote: (activeNote) => set({ activeNote }),
  decide: ({ dealId, lever, reason }) => {
    const day = get().day
    set((s) => ({
      decisions: [
        ...s.decisions.filter((d) => d.dealId !== dealId),
        { dealId, lever, reason, day },
      ],
    }))
    get().showToast('Sent. Decision logged with your reason.', () => get().undoDecision(dealId))
  },
  undoDecision: (dealId) =>
    set((s) => ({ decisions: s.decisions.filter((d) => d.dealId !== dealId), toast: null })),
  setDecisions: (decisions) => set({ decisions }),
  showToast: (text, undo) => set({ toast: { id: Date.now(), text, undo } }),
  clearToast: () => set({ toast: null }),
}))
