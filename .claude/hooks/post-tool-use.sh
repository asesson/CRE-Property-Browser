#!/bin/bash

# Claude Code Hook: Auto-commit to GitHub after successful tool use
# This hook runs after each tool use and commits changes if there are no errors

# Check if the tool use was successful (exit code 0)
if [ "$CLAUDE_TOOL_EXIT_CODE" -eq 0 ]; then
    
    # Check if we're in a git repository
    if ! git rev-parse --git-dir > /dev/null 2>&1; then
        echo "Not in a git repository, skipping auto-commit"
        exit 0
    fi
    
    # Check if there are any changes to commit
    if git diff --quiet && git diff --cached --quiet; then
        echo "No changes to commit"
        exit 0
    fi
    
    # Get the tool that was used
    TOOL_NAME="${CLAUDE_TOOL_NAME:-unknown}"
    
    # Get a brief description of what files were changed
    CHANGED_FILES=$(git diff --name-only HEAD 2>/dev/null | head -5 | tr '\n' ' ')
    STAGED_FILES=$(git diff --cached --name-only 2>/dev/null | head -5 | tr '\n' ' ')
    
    # Create a meaningful commit message
    if [ -n "$CHANGED_FILES" ]; then
        FILES_MSG="Modified: $CHANGED_FILES"
    elif [ -n "$STAGED_FILES" ]; then
        FILES_MSG="Modified: $STAGED_FILES"
    else
        FILES_MSG="Updated project files"
    fi
    
    # Stage all changes
    git add -A
    
    # Create commit with timestamp and tool info
    COMMIT_MSG="Auto-commit: $FILES_MSG

🤖 Generated with Claude Code using $TOOL_NAME
$(date '+%Y-%m-%d %H:%M:%S')"
    
    # Commit the changes
    if git commit -m "$COMMIT_MSG"; then
        echo "✅ Successfully committed changes to git"
        
        # Try to push to remote (if configured)
        if git remote get-url origin > /dev/null 2>&1; then
            echo "📤 Pushing to remote repository..."
            if git push; then
                echo "✅ Successfully pushed to GitHub"
            else
                echo "⚠️  Failed to push to remote. You may need to push manually."
            fi
        else
            echo "ℹ️  No remote repository configured. Commit saved locally."
        fi
    else
        echo "❌ Failed to commit changes"
    fi
else
    echo "Tool use failed (exit code: $CLAUDE_TOOL_EXIT_CODE), skipping auto-commit"
fi