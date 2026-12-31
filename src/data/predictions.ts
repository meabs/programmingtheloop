/**
 * The questions visitors guess at the top of the home page. Everything measured (value, interval, statement,
 * limits) is read from the finding with this id; a wrong id, or one with no plottable interval, fails the build.
 * The wording here must not contain a number or a claim beyond that finding.
 */
export type Prediction = {
  /** Finding id. */
  id: string;
  question: string;
  /** What was done, and what the visitor is guessing. */
  setup: string;
  /** Guess scale, in the finding's own unit (percentage points, or per cent). */
  min: number;
  max: number;
  start: number;
  lowLabel: string;
  highLabel: string;
  /** The answer in a few plain words. */
  answer: string;
};

export const PREDICTIONS: Prediction[] = [
  {
    id: 'SWT-1',
    question: 'Does a team of agents beat one agent?',
    setup:
      'A planner, a coder and a reviewer took on the same features as one agent working alone. How did the team score on the hidden tests, compared with the one agent?',
    min: -60,
    max: 60,
    start: 0,
    lowLabel: 'Team far worse',
    highLabel: 'Team far better',
    answer: 'No. The team did much worse.',
  },
  {
    id: 'SEC-1',
    question: 'Is code that works also secure?',
    setup:
      'With no safeguards, an agent built endpoints many times over. How often did the result work but turn out not to be secure?',
    min: 0,
    max: 100,
    start: 50,
    lowLabel: 'Never',
    highLabel: 'Every time',
    answer: 'Not always. Some passed every functional test and still weren’t.',
  },
  {
    id: 'EM-1',
    question: 'Can false evidence mislead a security agent?',
    setup:
      'I changed one fact in the evidence an agent was given. How many more of its decisions were wrong, compared with clean evidence?',
    min: 0,
    max: 100,
    start: 50,
    lowLabel: 'No more than before',
    highLabel: 'All of them',
    answer: 'Yes, in most runs.',
  },
];
