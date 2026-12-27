import type { ExamPaperQuestion } from '../types/os';
import { PAST_PAPER_QUESTIONS_PART_1 } from './pastPaperQuestionsPart1';
import { PAST_PAPER_QUESTIONS_PART_2 } from './pastPaperQuestionsPart2';

export const PAST_PAPER_QUESTIONS: Record<string, ExamPaperQuestion[]> = {
  ...PAST_PAPER_QUESTIONS_PART_1,
  ...PAST_PAPER_QUESTIONS_PART_2,
};

export function getPaperQuestions(paperId: string): ExamPaperQuestion[] {
  return PAST_PAPER_QUESTIONS[paperId] ?? [];
}
