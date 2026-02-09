# Multi Cursor Count

I made this with AI (GPT-Codex). Shows multi cursor order and total count next to each cursor.

![Preview screenshot](./.github/assets/preview.png)

## Options

### `multiCursorCount.labelFormat`

Format for cursor labels. Use `{index}` and/or `{total}` (e.g. `{index}/{total}`, `{index}`, `{total}`). New lines are not allowed.

### `multiCursorCount.labelCss`

Additional CSS appended to the label style (textDecoration). Use CSS declarations like `font-size: 0.5em; border: none;`. New lines are not allowed. Use `!important` to override the default style.
