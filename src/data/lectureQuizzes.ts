import type { LectureCheckQuestion } from '../types/os';
import { LECTURE_QUIZZES_PART_1 } from './lectureQuizzesPart1';
import { LECTURE_QUIZZES_PART_2 } from './lectureQuizzesPart2';
import { LECTURE_QUIZZES_PART_3 } from './lectureQuizzesPart3';

export const LECTURE_QUIZZES: Record<number, LectureCheckQuestion[]> = {
  ...LECTURE_QUIZZES_PART_1,
  ...LECTURE_QUIZZES_PART_2,
  ...LECTURE_QUIZZES_PART_3,
};

export function getLectureQuizQuestions(lecNumber?: number): LectureCheckQuestion[] {
  if (typeof lecNumber !== 'number') return [];
  return LECTURE_QUIZZES[lecNumber] ?? [];
}
