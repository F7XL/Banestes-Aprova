# Banestes Aprova

Aplicação React + Vite integrada ao projeto Supabase já configurado.

## Configuração

1. Copie `.env.example` para `.env.local`.
2. Preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com as variáveis do projeto.
3. Execute `npm install` e `npm run dev`.

## Organização funcional

- Disciplinas: lê `subjects` e `topics` do Supabase. Cada tópico expande na própria página da disciplina.
- Progresso: marcação local por usuário e navegador, sem alterar tabelas do banco.
- Biblioteca: seção separada para os capítulos complementares 10–15 e materiais cadastrados em `source_materials`.
- Arquivos privados: abre URLs assinadas do bucket `private-study-materials`.

Não são feitas alterações destrutivas no banco de dados. O conteúdo programático é exibido a partir dos registros publicados no Supabase.
