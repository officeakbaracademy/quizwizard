/** Pure helpers over the question bank. No React, no DOM. */

import { toBoard, toLevel } from '../api/student';
import { subjectOf } from './brand';

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export const EMPTY_FILTERS = {
  syllabus: '',
  paper: '',
  topic: '',
  difficulty: '',
};

export const EMPTY_COURSE = {
  subject: '',
  level: '',
  board: '',
};

/**
 * Papers are counted per uploaded paper, not per paper label, so two
 * uploads both called "Paper 2" count as two.
 */
export function getPaperInstanceKey(question) {
  // Each question carries the id of the paper it was uploaded with.
  return question.paperSetId;
}

export function summariseBank(questions) {
  return {
    totalQuestions: questions.length,
    totalMarks: questions.reduce((sum, q) => sum + (q.marks || 0), 0),
    papers: new Set(questions.map(getPaperInstanceKey)).size,
    topics: new Set(questions.map((q) => q.topic).filter(Boolean)).size,
  };
}

export function totalMarksOf(questions) {
  return questions.reduce((sum, q) => sum + (q.marks || 0), 0);
}

/* -------------------------------------------------------------------------- */
/* Course selection: subject, board and level                                 */
/* -------------------------------------------------------------------------- */

/**
 * The course picker's view of the catalog API: which subject, level and board
 * combinations exist, how many questions each has, and each course's paper
 * labels and topics (for the filter drop-downs). Anything with no questions
 * is shown as "in build".
 * catalog: what fetchCatalog returns, or null while it loads.
 */
export function buildCatalogue(catalog) {
  // Boards and levels are shown with the API's own names, e.g. "Cambridge", "AS".
  const courses = (catalog?.courses || []).map((course) => ({
    subject: subjectOf({ subject: course.name }),
    level: course.level,
    board: course.board,
    total: course.total || 0,
    papers: course.papers || [],
    topics: (course.topics || []).filter((t) => t.active !== false).map((t) => t.name),
  }));
  const count = (match) => courses.filter(match).reduce((sum, c) => sum + c.total, 0);

  // The student's own courses (null: no student, so everything is shown).
  const student = catalog?.student
    ? catalog.student.map((c) => ({ ...c, subject: subjectOf({ subject: c.subject }) }))
    : null;

  return {
    boards: (catalog?.boards || []).map((board) => board.name),
    levels: (catalog?.levels || []).map((level) => level.name),
    // Whether a student is logged in (their courses came from the student API).
    hasStudent: !!student,
    // Whether the student is enrolled in this subject (and board, and level,
    // when given). The catalog's names are read the same way as the
    // student's, so they match however each side writes them. Always false
    // when there is no student.
    enrolled: (subject, board, level) =>
      !!student &&
      student.some(
        (c) =>
          c.subject === subject &&
          (!board || c.board === toBoard(board)) &&
          (!level || c.level === toLevel(board, level)),
      ),
    subjectCount: (subject) => count((c) => c.subject === subject),
    courseCount: (subject, level, board) =>
      count((c) => c.subject === subject && c.level === level && c.board === board),
    course: (subject, level, board) =>
      courses.find((c) => c.subject === subject && c.level === level && c.board === board) || null,
  };
}

export function questionsForCourse(questions, { subject, level, board }) {
  if (!subject || !level || !board) return [];
  return questions.filter(
    (question) =>
      subjectOf(question) === subject && question.level === level && question.board === board,
  );
}

/* -------------------------------------------------------------------------- */
/* Filtering                                                                  */
/* -------------------------------------------------------------------------- */

export function uniqueSyllabuses(questions) {
  return [...new Set(questions.map((q) => q.syllabus).filter(Boolean))];
}

export function pluraliseMarks(marks) {
  return `${marks} mark${marks === 1 ? '' : 's'}`;
}
