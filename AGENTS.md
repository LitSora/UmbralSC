# UmbralSC — Agent workflow

1. Read the current branch, commit and relevant files before editing. Check for uncommitted local work if available; never overwrite it.
2. If authorized Notion and Linear connectors are available, retrieve project context and existing tasks. Fetch enabled Notion skills at session start and load relevant ones. Otherwise ask for the current handoff.
3. Use a scoped branch; preserve existing functionality and avoid unrelated changes. Do not expose private documentation, credentials or internal links in this public repository.
4. Verify changes with available tests; distinguish executed checks from proposed checks.
5. Update the handoff with commit, changes, tests, blockers and next action. Update the authorized private project tracker separately. Never mark a phase complete without evidence.
