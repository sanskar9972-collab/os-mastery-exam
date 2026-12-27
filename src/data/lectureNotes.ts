import type { LectureVisualNote } from '../types/os';
import { LECTURE_NOTES_PART_1 } from './lectureNotesPart1';
import { LECTURE_NOTES_PART_2 } from './lectureNotesPart2';

export const LECTURE_VISUAL_NOTES: Record<number, LectureVisualNote> = {
  ...LECTURE_NOTES_PART_1,
  ...LECTURE_NOTES_PART_2,
};

export function getLectureVisualNote(lecNumber?: number): LectureVisualNote | null {
  if (typeof lecNumber !== 'number') return null;
  return LECTURE_VISUAL_NOTES[lecNumber] ?? null;
}
