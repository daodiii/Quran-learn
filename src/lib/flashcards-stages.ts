// src/lib/flashcards-stages.ts
// The 50 flashcard sets in six stages, shared by the flashcard pages and their scripts.

export interface Stage { n: number; from: number; to: number }
export const STAGES: Stage[] = [[1, 5], [6, 10], [11, 20], [21, 30], [31, 40], [41, 50]]
  .map(([from, to], i) => ({ n: i + 1, from, to }));

export const stageOf = (set: number): Stage =>
  STAGES.find(s => set >= s.from && set <= s.to) ?? STAGES[STAGES.length - 1];
