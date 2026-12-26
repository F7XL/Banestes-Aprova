export function getVerticalizedTopicStatus({ done, due, practiced }) {
  if (due) return { id: 'review', label: 'Revisão pendente' };
  if (done) return { id: 'completed', label: 'Concluído' };
  if (practiced) return { id: 'practice', label: 'Em prática' };
  return { id: 'not-started', label: 'Não iniciado' };
}
