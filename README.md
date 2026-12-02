# Qyaya Bingo — Hall Console & Profit Platform (v1.8)

## Quick Start (100% Offline)
1. **Instant single file**: Double-click `Qyaya-Bingo-v1.8-SINGLE.html` in Chrome, Edge, Firefox, or Safari. No internet or server required.
2. **Windows Hall Launcher**: Double-click `START BINGO.bat` (launches local Python server if installed, or opens the standalone HTML automatically).

## What Changed in v1.8
- **Exact 100 Printed Cartelas (`QYAYA_FIXED_DECK_V1`)**: Embedded all 100 official printed cartelas (#1–#100) verbatim.
- **Lines / Patterns Required to Win (1 Zeg, 2 Zeg, 3 Zeg, 4+ Zeg & `− / +` Counter)**: Placed directly below the selected pattern tags; counts deduplicated completed lines/patterns against the chosen Zeg count.
- **True-Random 4-Game Winner Cooldown**: Uses cryptographically random Fisher-Yates draws while guaranteeing no cartela wins twice in a row—each winner waits until at least 4 other cartelas have won.
- **Not-a-Winner Sound (`lose.mp3`) & Upgraded Voice Studio**: Plays a built-in descending buzzer + spoken *"Not a winner yet!"* (replaceable with `lose.mp3`), plus full in-browser **Record selected** studio, **Bulk upload (1.mp3 ... 75.mp3, win.mp3, lose.mp3)**, and **Export / Import voice pack (.json)**.
- **Black Ball Pop-Out Stage & Commit-on-New-Game Profit Ledger**: Pure `#000000` black ball theater, celebratory *"Good Bingo!"* + cheering audio, and integer-cent ETB profit ledger & reports.
