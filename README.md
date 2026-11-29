# Catena Adventus

A golden chain of Catholic commentary on the four readings for the **Second Sunday of Advent, Year B (6 December 2026)**.

Live app: https://catena-adventus.vercel.app

Built for [poidh bounty #1572](https://poidh.xyz/base/bounty/1572).

## The readings

Verified against the [USCCB lectionary for 6 December 2026](https://bible.usccb.org/bible/readings/120626.cfm) (Lectionary 5):

| Role | Citation |
|---|---|
| First Reading | Isaiah 40:1–5, 9–11 |
| Responsorial Psalm | Psalm 85:9–14 (Vulgate / Douay-Rheims Psalm 84) |
| Second Reading | 2 Peter 3:8–14 |
| Gospel | Mark 1:1–8 |

Scripture on the site is quoted from the Douay-Rheims Bible (public domain). The texts proclaimed at Mass use the New American Bible; see the USCCB link above.

## What’s inside

- **39 verified quotations** from **14 voices**, spanning **1,845 years** — from St. Irenaeus of Lyons (c. 180) to Pope Leo XIV (2025).
- A **verse-by-verse catena** for all four readings: click a verse, read the chain of commentary beside it.
- **Compare** the same verse across a Church Father, a medieval or early-modern commentator, and a modern voice.
- A **timeline** of every voice, and **threads** that follow one theme (the voice in the wilderness, comfort, the kiss of justice and peace, holy waiting, the forerunner) across the Sunday.
- A short **lectio divina** path. The prayer prompts are ours and are labeled as such; they are not historical quotations.
- A **sources** page: every link we opened on 29 November 2026, and the rules that keep quotations distinct from summaries.

The voices are Irenaeus, Hilary of Poitiers, John Chrysostom, Jerome, Augustine, Bede, Theophylact of Ohrid, Thomas Aquinas, Cornelius a Lapide, George Leo Haydock, the Catechism of the Catholic Church, Benedict XVI, Francis, and Leo XIV.

## How it was verified

Every quotation was copied from a page opened on 29 November 2026. Nothing was invented. When a Father is reached through a compilation (the *Catena Aurea*, or Haydock reporting Bede or Jerome), the card names both the original author and the compilation.

Pope Leo XIV’s 7 December 2025 Angelus is included with a clear note: it was preached on the Year A parallel (Matthew 3), not on Mark 1. Pope Francis is dated 1936–2025; he died on 21 April 2025, and Leo XIV was elected on 8 May 2025.

The Sources page in the app lists every URL.

## Run it

This is a static site. No build step, no dependencies:

```sh
python3 -m http.server --directory . 8080
# open http://localhost:8080/
```

## Files

- `index.html`, `styles.css`, `app.js` — the app
- `data.js` — all readings, voices, quotations, threads, and source links
- `build_data.py` — regenerates `data.js`
- `LICENSE` (MIT)

## License

MIT. Scripture quotations are Douay-Rheims (public domain). Commentary quotations remain the work of their authors as linked; short excerpts from the Catechism and from papal addresses are reproduced here for study and commentary, with a link to the official page.
