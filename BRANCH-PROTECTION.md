# Branch protection

Apply these settings to `main` when this project goes on GitHub
(Settings → Branches → Add branch protection rule):

- Require a pull request before merging — no direct pushes to `main`.
- Require at least 1 approval, from moelzy (see `CODEOWNERS`).
- Require review from Code Owners.
- Dismiss stale approvals when new commits are pushed.
- Require status checks to pass (`node test.js`) before merging.
- Require conversation resolution before merging.
- Do not allow force pushes or branch deletion on `main`.
- moelzy merges himself; nobody else merges, including admins where the
  plan allows enforcing this.
