---
title: "Resolve Git merge conflicts in Neovim with Confly"
description: "A practical Confly workflow: compare Git conflict sides in Neovim, edit the result, stage one file, and avoid confusing ours and theirs during a rebase."
date: 2026-12-10
tags: [neovim, git, developer-tools]
categories: [software-engineering]
lang: en
---

Resolving a Git conflict involves two separate decisions: what the final code should do, and when the file is ready to stage. Removing conflict markers answers neither question by itself.

[Confly](/projects/confly/) is my open-source Neovim plugin for this workflow. It puts the two source versions beside an editable result, then uses Git to check whether a staged file is actually resolved. Here is how to work through a conflict without leaving the editor.

## Install and check the setup

You need Neovim 0.10.4 or newer, Git on your `PATH`, and a terminal at least 90 columns wide for the three-pane view. Confly is written in Lua and has no runtime dependencies beyond Neovim and Git.

For lazy.nvim, add this plugin specification:

<pre tabindex="0" role="region" aria-label="Confly lazy.nvim configuration"><code>{
  "AndresDuque/confly",
  main = "confly",
  cmd = { "Confly", "ConflyFiles", "ConflyResolve", "ConflyClose" },
  opts = {},
}</code></pre>

Run `:Lazy sync`, restart Neovim, then run `:checkhealth confly`. The [repository installation guide](https://github.com/AndresDuque/confly#installation) also covers native packages and trying a checkout without a plugin manager.

## Open a conflicted file

Start your merge, rebase, or cherry-pick with Git or lazygit. When Git reports conflicts, return to a buffer in that repository and run `:Confly`.

The file picker lists conflicted paths. Move with `j` and `k`, then press `Enter` to open one. The left pane shows Git’s stage 2 version, the right pane shows stage 3, and the middle is your editable result. The result initially preserves the working file, including conflict markers and existing unsaved edits.

Before choosing a side, read the pane headers. During a normal merge, the left side is the current branch and the right is the incoming change. During a rebase, the left is the version being rebased onto and the right is the commit being replayed. “Ours” does not always mean your feature branch.

## Build the result one region at a time

In a source pane, `j` and `k` navigate conflict regions. Press `c` to accept that side, `d` to use the opposite side, or `b` to include both, left first.

For example, if one branch adds input validation and the other changes the operation that follows it, accepting either side wholesale may lose required behavior. Including both can be a starting point, but you still need to check ordering, duplicate statements, and whether the combined code makes sense.

For a custom combination, edit the middle pane with ordinary Neovim commands. Remove that region’s conflict markers and press `<leader>cc` to confirm it. The middle pane retains normal editing and undo; the source panes’ single-key resolution shortcuts do not replace your normal editing keys there.

Use `<leader>c1`, `<leader>c2`, and `<leader>c3` to focus the left, result, and right panes if your terminal cannot distinguish Ctrl+number. Press `?` in a merge pane to see the key guide, including configured mappings.

## Save, stage, and verify

When the file is ready, run `:ConflyResolve` or press `<leader>cs`. Confly saves the result and stages only that path. The picker shows a green check only after Git confirms that the path has no unmerged index entries.

That check describes Git’s state, not the correctness of the code. Review `git diff --cached` and run the relevant tests before continuing. Once the remaining conflicts are resolved, use your usual Git workflow to finish the merge or run `git rebase --continue` or `git cherry-pick --continue` as appropriate. Confly does not create commits or continue these operations.

## Know when a choice affects the whole file

The picker’s `l` and `r` shortcuts accept and stage the entire left or right file. They include changes outside the highlighted conflict regions. Use them only when the complete version is the result you intend.

These shortcuts also handle binary conflicts. Accepting a missing side resolves a path as deleted. If you need to combine text from both versions, open the three-pane editor instead of selecting a whole-file shortcut.

## Keep Git as the source of truth

The useful boundary here is between editing a proposed result and declaring a path resolved. A UI can track local choices, but Git’s index determines whether the repository still contains an unmerged path.

That separation is an engineering principle I value: make intermediate state visible, and verify completion against the system that owns the state. You can explore this design in the [Confly project overview](/projects/confly/) or read the [source and current key reference](https://github.com/AndresDuque/confly). This walkthrough follows the repository documentation as of December 10, 2026.
