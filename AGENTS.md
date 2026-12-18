# Agent Rules — preadvisor-demo

## Deployment Policy
- **Do NOT enable Vercel GitHub auto-deployment** (do not connect the GitHub repository to Vercel for automatic builds/deploys).
- **Always trigger deployments explicitly via the Vercel CLI (`vercel --prod`) after every PR merge** into `main`.
- Verify the production build (`npm run build`) succeeds before deploying.
