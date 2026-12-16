/** A fictional sales org. Every name here is invented. */
import type { Person } from './types'

export const COMPANY = {
  name: 'Ledgerline',
  pitch: 'spend management for mid-market finance teams',
}

export const VP: Person = { id: 'maya', name: 'Maya Okafor', role: 'vp' }

export const MANAGERS: Person[] = [
  { id: 'priya', name: 'Priya Natarajan', role: 'manager', team: 'West' },
  { id: 'daniel', name: 'Daniel Cho', role: 'manager', team: 'Central' },
  { id: 'rosa', name: 'Rosa Alvarez', role: 'manager', team: 'East' },
  { id: 'sam', name: 'Sam Whitfield', role: 'manager', team: 'Mid-Market' },
]

const REP_NAMES: [string, string][] = [
  ['jordan', 'Jordan Ellis'],
  ['amara', 'Amara Osei'],
  ['luke', 'Luke Brennan'],
  ['mei', 'Mei Tanaka'],
  ['ethan', 'Ethan Park'],
  ['sofia', 'Sofia Reyes'],
  ['marcus', 'Marcus Bell'],
  ['hana', 'Hana Kowalski'],
  ['diego', 'Diego Morales'],
  ['claire', 'Claire Dubois'],
  ['omar', 'Omar Haddad'],
  ['nina', 'Nina Petrova'],
  ['tom', 'Tom Gallagher'],
  ['aisha', 'Aisha Rahman'],
  ['ben', 'Ben Lindqvist'],
  ['lena', 'Lena Fischer'],
  ['raj', 'Raj Mehta'],
  ['grace', 'Grace Liu'],
  ['owen', 'Owen Murphy'],
  ['zoe', 'Zoe Carter'],
  ['felix', 'Felix Wagner'],
  ['ivy', 'Ivy Thompson'],
]

export const REPS: Person[] = REP_NAMES.map(([id, name], i) => {
  const manager = MANAGERS[i % MANAGERS.length]!
  return { id, name, role: 'rep', team: manager.team, managerId: manager.id }
})

export const REVOPS: Person = { id: 'kai', name: 'Kai Brooks', role: 'revops' }

export const AI_NAME = 'Aurasell AI'

const ALL = [VP, ...MANAGERS, ...REPS, REVOPS]
const BY_ID = new Map(ALL.map((p) => [p.id, p]))

export function person(id: string): Person {
  const p = BY_ID.get(id)
  if (!p) throw new Error(`Unknown person: ${id}`)
  return p
}

export function firstName(id: string): string {
  if (id === 'ai') return 'AI'
  return person(id).name.split(' ')[0]!
}

export function managerOf(repId: string): Person {
  return person(person(repId).managerId ?? 'maya')
}
