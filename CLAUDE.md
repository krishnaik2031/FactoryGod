# CLAUDE.md

## Git worktrees

Always use a git worktree for larger updates, such as new features, refactors, or changes spanning multiple files. Small fixes can be made directly in the main checkout.

When a worktree task is done, the agent should commit its work, merge it into `main`, and then delete the worktree, unless the user explicitly says not to.
