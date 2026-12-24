# Evidence receipts

One receipt per gate, drill, review or release. Use a flat file `YYYY-MM-DD-name.md` or a folder
`YYYY-MM-DD-name/` containing `RECEIPT.md` plus logs, JSON or screenshots.

Every receipt records:

- what was run and why;
- the exact command;
- exit code;
- the observed output or the relevant failure tail;
- artifact paths;
- what could not be checked and why.

Create the first receipt with the bootstrap gate:

```bash
node scripts/gate.mjs
```
