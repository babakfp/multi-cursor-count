Build a minimal VS Code extension in **TypeScript**.

Behavior:

- When the user creates multiple cursors using **Ctrl + Shift + ArrowUp / ArrowDown**, display a small inline label next to each cursor.
- The label must follow the cursor as it moves.
- The label format is **(index/total)** where:
    - `index` is the cursor order from top to bottom, starting at 1
    - `total` is the number of active cursors

Example visual result ( `|` represents the cursor ):

example tex|(1/3)t one
example tex|(2/3)t two
example tex|(3/3)t three

Rules:

- No settings, no configuration, no commands, no UI panels
- No extra features beyond this behavior
- Works only for multi-cursor mode
- Keep the implementation as simple and direct as possible
- Use the VS Code Extension API only
- TypeScript only, no JavaScript

If any required detail is missing, ask before implementing.

---

make them float on top of the cursor like a tooltip (visible all the time) instead of being inline text that makes it hard to read and it's distracting.

---

make them super small. also, they show over the text and text goes under it and becomes unvisible. make it float eactly above the top of the cursor.
