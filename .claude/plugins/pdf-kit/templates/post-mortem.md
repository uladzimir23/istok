---
title: Post-Mortem — TODO инцидент
subtitle: TODO дата инцидента · TODO severity
author: sync-agency
date: 2026-08-15
---

::: tldr
- TODO — что случилось в одну строку.
- TODO — impact: duration + affected users + revenue.
- TODO — root cause в одну строку.
:::

## Ключевые цифры

::: metrics
::: metric
**TODO** _duration_
:::
::: metric
**TODO** _users affected_
:::
::: metric
**TODO** _revenue impact_
:::
::: metric
**TODO** _TTR (time-to-resolve)_
:::
:::

## Severity

[TODO SEV-1 / SEV-2 / SEV-3]{.chip .danger}

## Timeline

TODO — все ключевые события с точным временем UTC. Одна строка на событие.

- **HH:MM UTC** — TODO событие
- **HH:MM UTC** — TODO событие
- **HH:MM UTC** — TODO событие (detection)
- **HH:MM UTC** — TODO событие (escalation)
- **HH:MM UTC** — TODO событие (mitigation)
- **HH:MM UTC** — TODO событие (resolution)

## Что произошло

TODO — 2-3 абзаца хронологии для человека, который не был на инциденте.
Без deflection, без оправданий.

## Root cause

::: {.callout .danger}
TODO — первопричина в 1-2 предложения. Технически конкретно.
:::

## 5 whys

1. **Почему X случился?** TODO
2. **Почему Y привело к X?** TODO
3. **Почему Z привело к Y?** TODO
4. **Почему...?** TODO
5. **Почему...?** TODO

## Что сработало хорошо

- TODO
- TODO

## Что сработало плохо

- TODO
- TODO

## Action items

Каждый action — с owner'ом и датой.

- [ ] TODO — **owner:** TODO · **due:** TODO · [BLOCKING NEXT INCIDENT]{.chip .danger}
- [ ] TODO — **owner:** TODO · **due:** TODO · [PROCESS FIX]{.chip .warn}
- [ ] TODO — **owner:** TODO · **due:** TODO · [MONITORING]{.chip .info}

## Что не будем делать (и почему)

::: {.callout .rule}
TODO — предложения, которые обсуждались и отклонены. Показ границ = зрелость.
:::

---

**Blameless:** этот post-mortem описывает системную проблему, а не действия
конкретных людей. Все action items — про процессы и инструменты.
