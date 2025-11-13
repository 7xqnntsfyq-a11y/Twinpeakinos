export type MBTIDimension = 'EI' | 'SN' | 'TF' | 'JP';

export type MBTIAnswer = 'A' | 'B';

export interface MBTIQuestion {
  id: number;
  dimension: MBTIDimension;
  question: string;
  optionA: string;
  optionB: string;
  aScoresFor: 'E' | 'I' | 'S' | 'N' | 'T' | 'F' | 'J' | 'P';
}

export const mbtiQuestions: MBTIQuestion[] = [
  {
    id: 1,
    dimension: 'EI',
    question: 'At a social gathering, you typically:',
    optionA: 'Feel energized by interacting with many people',
    optionB: 'Prefer one-on-one conversations or small groups',
    aScoresFor: 'E',
  },
  {
    id: 2,
    dimension: 'EI',
    question: 'When facing a problem, you prefer to:',
    optionA: 'Talk it through with others',
    optionB: 'Think it through privately first',
    aScoresFor: 'E',
  },
  {
    id: 3,
    dimension: 'EI',
    question: 'You recharge your energy by:',
    optionA: 'Being around other people',
    optionB: 'Spending time alone',
    aScoresFor: 'E',
  },
  {
    id: 4,
    dimension: 'EI',
    question: 'In group settings, you usually:',
    optionA: 'Listen more than you speak',
    optionB: 'Jump into conversations easily',
    aScoresFor: 'I',
  },
  {
    id: 5,
    dimension: 'EI',
    question: 'After a busy week, you look forward to:',
    optionA: 'Going out and socializing',
    optionB: 'Quiet time at home',
    aScoresFor: 'E',
  },
  {
    id: 6,
    dimension: 'SN',
    question: 'You focus more on:',
    optionA: 'Concrete facts and details',
    optionB: 'Patterns and possibilities',
    aScoresFor: 'S',
  },
  {
    id: 7,
    dimension: 'SN',
    question: 'When learning something new, you prefer:',
    optionA: 'Step-by-step instructions',
    optionB: 'Understanding the big picture first',
    aScoresFor: 'S',
  },
  {
    id: 8,
    dimension: 'SN',
    question: 'You are more interested in:',
    optionA: 'What is possible and theoretical',
    optionB: 'What is real and practical',
    aScoresFor: 'N',
  },
  {
    id: 9,
    dimension: 'SN',
    question: 'When reading, you:',
    optionA: 'Read between the lines',
    optionB: 'Focus on the literal meaning',
    aScoresFor: 'N',
  },
  {
    id: 10,
    dimension: 'SN',
    question: 'You trust:',
    optionA: 'Experience and proven methods',
    optionB: 'Inspiration and new approaches',
    aScoresFor: 'S',
  },
  {
    id: 11,
    dimension: 'TF',
    question: 'When making decisions, you prioritize:',
    optionA: 'Logic and objective analysis',
    optionB: 'Personal values and how people feel',
    aScoresFor: 'T',
  },
  {
    id: 12,
    dimension: 'TF',
    question: 'You value:',
    optionA: 'Compassion and harmony',
    optionB: 'Fairness and consistency',
    aScoresFor: 'F',
  },
  {
    id: 13,
    dimension: 'TF',
    question: 'When giving feedback, you tend to:',
    optionA: 'Consider the other person\'s feelings',
    optionB: 'Be direct and straightforward',
    aScoresFor: 'F',
  },
  {
    id: 14,
    dimension: 'TF',
    question: 'In conflicts, you focus on:',
    optionA: 'Finding the most rational solution',
    optionB: 'Maintaining relationships',
    aScoresFor: 'T',
  },
  {
    id: 15,
    dimension: 'TF',
    question: 'You are more convinced by:',
    optionA: 'Logical arguments',
    optionB: 'Emotional appeals',
    aScoresFor: 'T',
  },
  {
    id: 16,
    dimension: 'JP',
    question: 'You prefer to:',
    optionA: 'Have things decided and planned',
    optionB: 'Keep your options open',
    aScoresFor: 'J',
  },
  {
    id: 17,
    dimension: 'JP',
    question: 'Your workspace is typically:',
    optionA: 'Flexible and adaptable',
    optionB: 'Organized and structured',
    aScoresFor: 'P',
  },
  {
    id: 18,
    dimension: 'JP',
    question: 'You approach deadlines by:',
    optionA: 'Working in bursts closer to the deadline',
    optionB: 'Planning ahead and finishing early',
    aScoresFor: 'P',
  },
  {
    id: 19,
    dimension: 'JP',
    question: 'You feel more comfortable with:',
    optionA: 'Clear schedules and routines',
    optionB: 'Spontaneity and flexibility',
    aScoresFor: 'J',
  },
  {
    id: 20,
    dimension: 'JP',
    question: 'When planning a trip, you:',
    optionA: 'Create a detailed itinerary',
    optionB: 'Go with the flow',
    aScoresFor: 'J',
  },
];

export function calculateMBTIType(answers: Record<number, MBTIAnswer>): string {
  const scores = {
    E: 0,
    I: 0,
    S: 0,
    N: 0,
    T: 0,
    F: 0,
    J: 0,
    P: 0,
  };

  mbtiQuestions.forEach((question) => {
    const answer = answers[question.id];
    if (!answer) return;

    if (answer === 'A') {
      scores[question.aScoresFor]++;
    } else {
      const dimension = question.dimension;
      if (dimension === 'EI') {
        scores[question.aScoresFor === 'E' ? 'I' : 'E']++;
      } else if (dimension === 'SN') {
        scores[question.aScoresFor === 'S' ? 'N' : 'S']++;
      } else if (dimension === 'TF') {
        scores[question.aScoresFor === 'T' ? 'F' : 'T']++;
      } else if (dimension === 'JP') {
        scores[question.aScoresFor === 'J' ? 'P' : 'J']++;
      }
    }
  });

  const type =
    (scores.E >= scores.I ? 'E' : 'I') +
    (scores.S >= scores.N ? 'S' : 'N') +
    (scores.T >= scores.F ? 'T' : 'F') +
    (scores.J >= scores.P ? 'J' : 'P');

  return type;
}
