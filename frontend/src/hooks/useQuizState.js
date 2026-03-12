import { useState, useCallback } from 'react';

export function useQuizState(questions = []) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(new Set());

  const submitAnswer = useCallback((questionId, answer) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
    setSubmitted(prev => {
      const next = new Set(prev);
      next.add(questionId);
      return next;
    });
  }, []);

  const isSubmitted = useCallback((questionId) => {
    return submitted.has(questionId);
  }, [submitted]);

  const getScore = useCallback(() => {
    let correct = 0;
    let total = submitted.size;
    for (const q of questions) {
      if (submitted.has(q.questionId)) {
        const userAnswer = answers[q.questionId];
        if (q.type === 'MCQ') {
          if (userAnswer === q.correctAnswer) correct++;
        } else {
          // For SAQ, count as answered (manual grading in real scenario)
          // For demo: any non-empty answer counts as attempted
          if (userAnswer && userAnswer.trim().length > 0) correct++;
        }
      }
    }
    return { correct, total, percentage: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }, [answers, submitted, questions]);

  const getAnswer = useCallback((questionId) => {
    return answers[questionId] || null;
  }, [answers]);

  return {
    answers,
    submitAnswer,
    isSubmitted,
    getScore,
    getAnswer,
    submittedCount: submitted.size
  };
}
