import { normalizeTopicStudyStage } from './study-sequence.js';

export const TOPIC_CYCLE_STAGES = Object.freeze([
  { id: 'theory', number: 1, label: 'Teoria', shortLabel: 'Teoria', description: 'Leitura e exemplo prático' },
  { id: 'practice', number: 2, label: 'Prática', shortLabel: 'Prática', description: 'Questões de fixação' },
  { id: 'verification', number: 3, label: 'Verificação', shortLabel: 'Verificação', description: 'Outro conjunto de questões' },
  { id: 'review', number: 4, label: 'Revisão espaçada', shortLabel: 'Revisão', description: 'Volta em 1, 3, 7 ou 14 dias' },
]);

export function topicCycleIndex(stage) {
  const normalized = normalizeTopicStudyStage(stage);
  if (normalized === 'complete') return TOPIC_CYCLE_STAGES.length;
  const index = TOPIC_CYCLE_STAGES.findIndex((item) => item.id === normalized);
  return index < 0 ? 0 : index;
}

export function topicCycleState(stage, stepId) {
  const current = topicCycleIndex(stage);
  const stepIndex = TOPIC_CYCLE_STAGES.findIndex((item) => item.id === stepId);
  if (stepIndex < 0) return 'upcoming';
  if (current >= TOPIC_CYCLE_STAGES.length || stepIndex < current) return 'done';
  if (stepIndex === current) return 'current';
  return 'upcoming';
}

export function estimateReadingMinutes(lesson) {
  const parts = [
    lesson?.intro,
    lesson?.example,
    ...(Array.isArray(lesson?.sections) ? lesson.sections.map((section) => `${section?.[0] || ''} ${section?.[1] || ''}`) : []),
  ];
  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function extractLessonContrast(lesson) {
  if (lesson?.contrast?.right && lesson?.contrast?.wrong) {
    return { right: String(lesson.contrast.right), wrong: String(lesson.contrast.wrong) };
  }
  const blobs = [
    lesson?.example,
    lesson?.intro,
    ...(Array.isArray(lesson?.sections) ? lesson.sections.map((section) => section?.[1]) : []),
  ].filter(Boolean);
  for (const text of blobs) {
    const labeled = String(text).match(/certo[:\s]+[“"]([^”"]+)[”"][\s\S]{0,80}errado[:\s]+[“"]([^”"]+)[”"]/i);
    if (labeled) return { right: labeled[1], wrong: labeled[2] };
    const versus = String(text).match(/[“"]([^”"]{8,80})[”"]\s+(?:e não|não)\s+[“"]([^”"]{8,80})[”"]/i);
    if (versus) return { right: versus[1], wrong: versus[2] };
  }
  return null;
}

export function journeyNodeState({ topicId, currentTopicId, done, orderedIds }) {
  if (done?.[topicId]) return 'done';
  if (topicId === currentTopicId) return 'current';
  const currentIndex = orderedIds.indexOf(currentTopicId);
  const topicIndex = orderedIds.indexOf(topicId);
  const nextId = orderedIds.find((id, index) => index > currentIndex && !done?.[id]) || orderedIds[currentIndex + 1];
  if (topicId === nextId) return 'next';
  if (topicIndex > currentIndex + 1) return 'locked';
  return 'next';
}

export function journeyStatusLabel({ state, stage, accuracy }) {
  if (state === 'done') return accuracy == null ? 'Concluído' : `Concluído · ${accuracy}%`;
  if (state === 'current') {
    const normalized = normalizeTopicStudyStage(stage);
    if (normalized === 'practice') return 'Em andamento · prática';
    if (normalized === 'verification') return 'Em andamento · verificação';
    if (normalized === 'review') return 'Em andamento · revisão';
    if (normalized === 'complete') return 'Ciclo concluído';
    return 'Em andamento · teoria';
  }
  if (state === 'locked') return 'Bloqueado';
  return 'Próximo';
}

export function findOpenStudyTopic(expanded = {}, topics = []) {
  const key = Object.keys(expanded).find((item) => item.startsWith('topic-') && expanded[item]);
  if (!key) return null;
  const topicId = key.slice(6);
  return topics.find((topic) => topic.id === topicId) || null;
}

export function studyAreaMode(stage) {
  const normalized = normalizeTopicStudyStage(stage);
  if (normalized === 'practice' || normalized === 'verification' || normalized === 'review') return 'questions';
  return 'theory';
}
