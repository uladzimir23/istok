// Telegram-уведомление при новой заявке (коллекция leads).
// Переменные среды: TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID.
// Задаются в docker-compose как env_file или environment — не в git.
onRecordAfterCreateRequest((e) => {
  const token = $os.getenv("TELEGRAM_BOT_TOKEN")
  const chat  = $os.getenv("TELEGRAM_CHAT_ID")
  if (!token || !chat) return

  const r = e.record
  const name    = r.get("name") || "—"
  const phone   = r.get("phone") || "—"
  const email   = r.get("email") || ""
  const msg     = r.get("message") || ""
  const source  = r.get("source") || ""
  const product = r.get("productSlug") || ""

  const lines = [
    "🪑 *Новая заявка — Исток-мебель*",
    `👤 ${name}`,
    `📞 ${phone}`,
  ]
  if (email)   lines.push(`✉️ ${email}`)
  if (product) lines.push(`📦 Товар: ${product}`)
  if (source)  lines.push(`🔗 Источник: ${source}`)
  if (msg)     lines.push(`💬 ${msg}`)

  try {
    $http.send({
      url: `https://api.telegram.org/bot${token}/sendMessage`,
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chat,
        text: lines.join("\n"),
        parse_mode: "Markdown",
      }),
    })
  } catch (_) {
    // Не блокируем создание заявки при сбое уведомления.
  }
}, "leads")
