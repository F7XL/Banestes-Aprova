import test from 'node:test';
import assert from 'node:assert/strict';
import { getLesson } from '../src/lib/lesson-content.js';

const cases = [
  {
    subject: 'Atualidades do Mercado Financeiro',
    title: 'Educação financeira, inclusão financeira e proteção do consumidor financeiro',
    url: 'https://www.youtube.com/watch?v=8tm1dzYKENw',
  },
  {
    subject: 'Conhecimentos Bancários/Securitários',
    title: 'Educação financeira e proteção do consumidor de produtos e serviços financeiros',
    url: 'https://www.youtube.com/watch?v=8tm1dzYKENw',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Perfil, necessidades e comportamento do consumidor de produtos financeiros',
    url: 'https://www.youtube.com/watch?v=TssjUIsyeXY',
  },
  {
    subject: 'Vendas, Negociação e Atendimento',
    title: 'Educação financeira e orientação ao cliente',
    url: 'https://www.youtube.com/watch?v=cI4uyJ57DZc',
  },
  {
    subject: 'Língua Portuguesa',
    title: 'Pronomes',
    url: 'https://www.youtube.com/watch?v=4LVbsP4v13c',
  },
  {
    subject: 'Língua Portuguesa',
    title: 'Flexão nominal e verbal',
    url: 'https://www.youtube.com/watch?v=Ur0UkrvSxKU',
  },
];

test('topic video lessons point to specific, direct videos', () => {
  for (const item of cases) {
    const lesson = getLesson(item.subject, { title: item.title });
    assert.equal(lesson.videoUrl, item.url, item.title);
    assert.match(lesson.videoUrl, /^https:\/\/www\.youtube\.com\/watch\?v=/, item.title);
    assert.ok(lesson.videoLabel, item.title + ' must have a descriptive video label');
    assert.ok(lesson.videoDescription, item.title + ' must explain the video relevance');
  }
});
