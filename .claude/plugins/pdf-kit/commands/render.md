---
description: Прогнать .md через pdf-kit render.sh с флагами
argument-hint: <path-to-md> [--mobile] [--docx] [--eyebrow "TEXT"] [--css PATH] [--overlay-css PATH]
---

Запусти `.claude/plugins/pdf-kit/tool/render.sh` с аргументами: $ARGUMENTS

Если аргументов нет — вежливо попроси путь к .md.
Если путь есть, но флагов нет:
- добавь `--mobile` если файл длиннее 5 страниц (эвристика — > 500 строк .md),
- добавь `--docx` если пользователь упомянул «клиенту» или «на согласование»,
- используй `--css letter.css` вместо report.css если это письмо/cover letter,
- используй `--overlay-css PATH` для бренд-оверлея поверх базового CSS.

Флаги:
- `--css PATH`         полная замена CSS (для писем: `tool/letter.css`)
- `--overlay-css PATH` накладывается поверх базового CSS (можно несколько раз)
- `--mobile`           дополнительно letter-size PDF (105×165mm)
- `--eyebrow TEXT`     строка над заголовком
- `--qr URL`           QR-код в футер

После успешного рендера — сообщи путь к PDF и предложи `open <path>`.

Если рендер упал на mermaid — автоматически запусти skill `fix-mermaid`.
