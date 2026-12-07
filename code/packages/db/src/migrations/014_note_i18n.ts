export const migration014NoteI18n = {
  version: 14,
  name: 'note_i18n',
  up: `
    ALTER TABLE notes ADD COLUMN lang TEXT NOT NULL DEFAULT 'zh-CN';
    ALTER TABLE notes ADD COLUMN url_slug TEXT;
    ALTER TABLE notes ADD COLUMN translation_key TEXT;
    UPDATE notes SET url_slug = slug, translation_key = slug;
    CREATE INDEX idx_notes_lang_visibility ON notes(lang, visibility);
    CREATE INDEX idx_notes_translation_key ON notes(translation_key);
  `,
} as const;
