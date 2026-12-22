# Releasing AOP Builder

The original hosted generator uses a historical Git revision (e38e8cb) which is missing from this repository. The baseline manifest identifies its source files by their existing Vercel digests. Current Git files listed in overlay.json override those paths or add new paths. This rebuilds the original Next.js application alongside the personal browser workspace and authenticated Django service. Git deployments are explicitly disabled for this composition so that a push cannot accidentally replace the generator with the older files on main.

Run python3 release/deploy.py --check to validate the local overlay. With a Vercel API token in VERCEL_TOKEN, run python3 release/deploy.py for a preview. Use --production only for an approved release. Verify the public alias after it is ready. The existing database connection and session key belong in the project's sensitive AOP_DATABASE_URL and AOP_SECRET_KEY settings. Never commit those values.

Test the generator at /, the financial workpaper at /studio.html#diligence, and the company portal at /team. Django migrations run in the dedicated aop_studio database before promotion. Keep previous deployments available for rollback. Long-term recovery requires the historical source tree or accessible baseline digests. A vanilla Git checkout alone does not recreate the historical generator.
