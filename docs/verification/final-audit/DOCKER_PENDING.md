# Required Docker acceptance

**Pending.** Docker CLI and an authorized Engine connection are unavailable in this executor. No Docker resources were created. On a Docker-enabled runner:

1. Verify both Client and Server with docker version and docker info. Pull node:22-slim and postgres:17. Record RepoDigests, IDs, architecture and actual versions.
2. Install dependencies with npm ci --ignore-scripts during preparation. On a clean copy create a dedicated internal bridge and disposable PostgreSQL database. Confirm readiness and SQL from another container.
3. Run the server/test container with --cpus=1 --memory=1g --pids-limit=256. Inspect effective cgroup settings. Test the internal database connection and separately check external DNS and direct-IP TCP against a positive-control destination.
4. Use the rubric's .env defaults plus the supplied database and random JWT secret. Measure npm test on an empty DB against five minutes, then seed and time startup against 30 seconds.
5. Repeat fresh-file contract checks, separate continuous diagnostic, persistence and production C1–C11 browser flow offline. Record actual exits and durations. Remove only resources created for this run.

Reviewed candidate only. Do not submit until the team's required final acceptance and score review.

Final audit: docker was absent from PATH and /var/run/docker.sock was absent. The original and revised candidates were exercised on native Linux. The Docker limits are one CPU, 1 GiB and 256 processes. The official startup deadline is 30 seconds and the test deadline is five minutes. Record actual image IDs, a successful internal SQL check, external TCP denial independent of DNS and cold-copy timings from the revised archive.

## Update — 7 December 2026

The earlier pending statements above are historical, not the current status. The team reported a passing API-level run with official node:22-slim and postgres:17 images on linux/arm64: 49/49 tests (16 s), startup 1.22 s, 173/173 fresh-file examples, 19 HTTP check groups without failures and fail-fast without JWT_SECRET. The official-image summary is [here](../pa4/official-docker-run-20261207.txt); the current consolidated status is [here](../pa4/FINAL_ACCEPTANCE_STATUS.md). Browser walkthrough, restart and rotation passed in the earlier stand-in container run. No official-image amd64 or browser rerun was performed. The earlier native and cloud figures remain historical evidence.
