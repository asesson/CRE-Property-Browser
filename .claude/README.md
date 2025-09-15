# Claude Code Hooks Configuration

This directory contains Claude Code hooks that automatically manage Git commits.

## Setup Complete ✅

- **post-tool-use.sh**: Automatically commits changes after successful Claude Code tool use
- **config.json**: Configuration for hook behavior

## How it works:

1. **After each successful tool use** (file edits, writes, etc.), the hook runs
2. **Checks for changes** in the git repository
3. **Stages all changes** (`git add -A`)
4. **Creates a commit** with descriptive message including:
   - Files that were changed
   - Tool that was used
   - Timestamp
   - Claude Code signature
5. **Pushes to GitHub** (if remote is configured)

## To connect to GitHub:

```bash
# Create a new repository on GitHub, then:
git remote add origin https://github.com/yourusername/commercial-property-browser.git
git branch -M main
git push -u origin main
```

## Features:

- ✅ Only commits on successful tool use (no errors)
- ✅ Descriptive commit messages with context
- ✅ Automatic staging of all changes
- ✅ Auto-push to remote (if configured)
- ✅ Graceful handling of missing remote
- ✅ Timestamps and tool attribution

## Example commit message:
```
Auto-commit: Modified src/components/PropertyCard.tsx src/types/property.ts

🤖 Generated with Claude Code using Edit
2025-09-12 17:52:15
```

The hook will now run automatically after each successful code change!