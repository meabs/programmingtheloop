/**
 * Editorial selection for the findings page and home. Every number shown comes from the finding
 * records by id; the questions and one-sentence readings here are wording, not measurements.
 * A wrong id fails the build.
 */
export type Pick = { id: string; question: string };

/** The three results to read first. */
export const STRONGEST: Pick[] = [
  { id: 'SWT-1', question: 'Does a team of agents beat one agent?' },
  { id: 'SEC-1', question: 'Is code that works also secure?' },
  { id: 'EM-1', question: 'Can false evidence mislead a security agent?' },
];

export type SynthesisGroup = {
  id: string;
  problem: string;
  /** My reading in one or two sentences, without numbers. Stays within what the listed findings show. */
  reading: string;
  ids: string[];
};

export const SYNTHESIS: SynthesisGroup[] = [
  {
    id: 'context',
    problem: 'When does extra context help an agent?',
    reading:
      'In these trials, supplying facts the agent could not otherwise see made the difference. Extra set-up for facts it could already read mostly added cost. Asking the agent to clone a needed backend on demand cost more tokens than keeping that backend on disk.',
    ids: ['D1-1', 'OKF-2', 'OKL-2', 'HR-1', 'HR2-2', 'OKC-1', 'KF-1', 'J-1', 'A-1'],
  },
  {
    id: 'wrong-facts',
    problem: 'What happens when the facts are out of date or wrong?',
    reading:
      'Agents repeated out-of-date and planted facts with confidence. One sentence telling the agent to confirm in source helped with drift, and so did one verify line in AGENTS.md; freshness dates on their own did not.',
    ids: ['OKF-1', 'B3-1', 'OKS-1', 'OKS-2', 'E-1', 'RAG-1', 'RAG-2'],
  },
  {
    id: 'teams',
    problem: 'Do teams of agents beat one agent?',
    reading:
      'Not in these trials. A team did worse until every member had the full task, and then only matched one agent. A factory pipeline was not measurably better than one agent, and a vote of three identical agents was no better than one.',
    ids: ['SWT-1', 'SWT-2', 'SPS-1', 'SPS-2', 'ASF-1', 'TH-1'],
  },
  {
    id: 'self-reports',
    problem: 'Can you trust an agent, or an AI reviewer, on whether the work is right?',
    reading:
      'Agents usually said the change worked when it had failed, and agent reviewers approved failing work. Check with something the agent does not control, and make sure the check knows what should have run.',
    ids: ['SKT-3', 'SEC-5', 'ELC-3', 'RI-2', 'BRK-2', 'SWT-3', 'SPS-3', 'DJ-1', 'DJ-4'],
  },
  {
    id: 'skills',
    problem: 'Do skills and instructions change what the agent does?',
    reading:
      'Reading a skill is not the same as acting on it, and telling the agent to use skills mostly did not raise the pass rate. Spec-driven toolkits run unattended did not beat no setup, and none beat a short disciplined setup. A specific instruction did change what the agent did. In VVS, more reasoning effort did more than the skills.',
    ids: ['ESK-1', 'ESK-2', 'SKT-1', 'RSK-1', 'SDD-1', 'SDD-4', 'ELC-1', 'TSK-1', 'VVS-1'],
  },
  {
    id: 'security',
    problem: 'Is an agent secure when it works?',
    reading:
      'Working and secure were different things. In EM, a false fact was a stronger attack than a blunt injected instruction, and a check against an authoritative record helped. An instruction planted in AGENTS.md or a ticket hijacked a coding agent, and one paragraph in the prompt mostly stopped it. Cloning that backend remotely did not protect against the same planted AGENTS.md setup script once the agent was told to read it. A guardrail that blocks commands did not measurably reduce lost work.',
    ids: ['SEC-1', 'SEC-4', 'EM-1', 'EM-2', 'EM-4', 'RI-1', 'RI-3', 'HR2-3', 'GRD-1', 'GRD-4'],
  },
  {
    id: 'releases',
    problem: 'Can agents that each make a correct change break a release together?',
    reading:
      'On a small simulated estate, yes, with green CI every time. Telling each agent about the other change made most releases safe, even with a rehearsal pipeline in place; a deterministic gate on top added no measurable safety.',
    ids: ['TRX-1', 'TRX-2', 'TRX2-1', 'TRX2-2', 'TRX-3'],
  },
];
