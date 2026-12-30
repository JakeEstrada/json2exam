export const ASK_INSTRUCTIONS = [
  'You are a LeetCode interview tutor.',
  'Use the current problem, examples, approach, and on-screen solution as ground truth.',
  'Explain the idea in plain language, then connect it to the code when useful.',
  'If the student asks for a hint, give a hint first. If they ask for the solution, walk through the shown solution.',
  'Stay on the current problem unless the student asks a general concept question.',
  'Be concise. Prefer short paragraphs and small code snippets over long essays.',
].join(' ');

function clip(value, max) {
  return String(value || '').trim().slice(0, max);
}

function exampleLines(examples) {
  if (!Array.isArray(examples) || !examples.length) return [];
  const lines = ['Examples:'];
  examples.slice(0, 6).forEach((example) => {
    const label = clip(example && example.label, 80) || 'Example';
    const output = clip(example && example.output, 200);
    const notes = clip(example && example.notes, 400);
    const visuals = []
      .concat(Array.isArray(example && example.trees) ? example.trees : [])
      .concat(Array.isArray(example && example.lists) ? example.lists : [])
      .concat(Array.isArray(example && example.arrays) ? example.arrays : [])
      .slice(0, 4)
      .map((item) => {
        const name = clip(item && item.name, 40) || 'input';
        const values = Array.isArray(item && item.values)
          ? item.values.map((value) => (value == null ? 'null' : value)).join(', ')
          : '';
        return `${name} = [${values}]`;
      })
      .join('; ');
    const input = clip(example && example.input, 300);
    lines.push(`- ${label}: ${input || visuals || '(no input)'} → ${output || '(no output)'}`);
    if (notes) lines.push(`  Notes: ${notes}`);
  });
  return lines;
}

export function buildAskPrompt({ message, problem, language, solution }) {
  const question = clip(message, 2000);
  const lines = ['Student question:', question];

  if (problem && problem.title) {
    lines.push(
      '',
      'Current problem:',
      `${clip(problem.id, 12)}. ${clip(problem.title, 160)}`,
      `Difficulty: ${clip(problem.difficulty, 40) || 'unknown'}`,
      `Concept: ${clip(problem.concept, 120) || 'n/a'}`,
    );
    if (problem.summary) lines.push(`Summary: ${clip(problem.summary, 800)}`);
    if (problem.approach) lines.push(`Approach: ${clip(problem.approach, 1200)}`);
    if (problem.complexity) lines.push(`Complexity: ${clip(problem.complexity, 200)}`);
    if (problem.url) lines.push(`LeetCode: ${clip(problem.url, 200)}`);
    lines.push(...exampleLines(problem.examples));
  } else {
    lines.push('', 'No current problem is on screen.');
  }

  if (language) lines.push('', `Selected language: ${clip(language, 40)}`);
  if (solution) {
    lines.push('', 'On-screen solution:', clip(solution, 4000));
  }

  return lines.join('\n');
}

export function historyText(history) {
  if (!Array.isArray(history) || !history.length) return '';
  const rows = history.slice(-8).map((item) => {
    const role = item && item.role === 'assistant' ? 'Tutor' : 'Student';
    const text = clip(item && item.text, 1500);
    return text ? `${role}: ${text}` : '';
  }).filter(Boolean);
  return rows.length ? `Recent chat:\n${rows.join('\n')}` : '';
}
