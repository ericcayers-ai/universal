# Evidence receipts

One receipt per gate, review or release under `docs/evidence/`. Record:

- what was run and why;
- the exact command;
- exit code;
- observed output or the relevant failure tail;
- artifact paths;
- anything not checked or blocked with the exact local verification command.

Live receipts for ordinary changes are also recorded in `tasks/NOW.md`. Never claim a gate passed
without output from the same session as the change.
