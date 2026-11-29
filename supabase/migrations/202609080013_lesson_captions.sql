-- Lesson captions (P1-4): optional WebVTT path per lesson and per session.
begin;

alter table public.voispeech_lessons
  add column if not exists caption_path text;

alter table public.voispeech_lesson_sessions
  add column if not exists caption_path text;

commit;
