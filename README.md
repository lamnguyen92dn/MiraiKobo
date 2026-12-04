**English** | [Tiếng Việt](README.vi.md)

# Internal administrative request assistant: deployment package

An internal web application with a chat assistant in the right-hand panel. The assistant helps users prepare and check requests for two procedures:

- annual leave, personal leave, and sick leave paid by social insurance (BHXH);
- requests to grant, change or revoke access to systems. The application only creates the request; it never changes real permissions.

The assistant opens the right form, pre-fills it, and explains the rule-based check results. The user always presses Submit. The assistant has no tool for approving requests.

## 1. Read before onboarding real users

This build runs reliably at pilot level. Real use requires handling the following:

| Item | Current state | What to do |
|---|---|---|
| Accounts | On first start, the backend loads 16 sample accounts from `data/demo/fixtures.json`, all sharing the password `demo123`. The application has no account management, password change or single sign-on yet. | Minimum: edit `demo_password` and the `users` list in `fixtures.json` **before the first start**. Long term: connect SSO or the HR system. |
| Business data | Units, HR records, work schedules, leave balances, public holidays, and the system and permission catalogue are all simulated data in `fixtures.json`. | Replace with real data, or connect real sources through external data plugins (section 7). |
| Regulations | Actions are based on the assumed rule set `APP_CONFIG_DEMO`. The source for Decision 6395 is in `policies/`, but its effective status has not been verified, so it is not used as a basis for actions. | A regulation expert reviews and activates the real rule set on the Expert page. |
| Applying permissions | The `sim.provision` account applies simulated permissions after a request is approved. | Connect the real provisioning system if needed, or stop at the request step. |
| Agent runtime | DeepSeek Harness 0.2.1-rc.5, a pre-release (the SDK wheel is bundled in `backend/vendor/`). | Watch for the official release. You can switch to `AGENT_RUNTIME=openai` (calls the gateway directly) if Harness fails. |
| HTTPS | The web container serves http on port 80 internally. | Put it behind your organisation's HTTPS proxy and set `COOKIE_SECURE=1` (section 6). |

Full list of decisions and gaps: `docs/decisions_and_gaps.md`.

## 2. Components

```text
docker-compose.yml   4 services: db, backend, web, mock-ngoai (only with --profile demo)
.env.example         deployment config template; copy to .env
backend/             FastAPI (Python 3.14)
  app/domain/        request state machine, leave and permission checks, work schedules, rule engine
  app/services/      auth, requests (authorization, versions), regulation retrieval, UI commands, chat, audit log
  app/agent/         business tools, mock / openai / harness runtimes, versioned prompts
  app/capabilities/  module registry (menus, tools, procedures); new features are declared here
  app/plugins/       external data plugins, webhooks, combined rules
  migrations/        SQL run in order 001–017; initdb/ creates the test database
  sandbox_modules/   sample module (meeting room booking) showing how to add a feature
  tests/             pytest
  vendor/            DeepSeek Harness SDK 0.2.1rc5 wheel
frontend/            React 19 + TypeScript + Vite; built statically and served by nginx, /api proxied to backend
mock_ngoai/          two simulated external systems (work calendar, ServiceDesk) for trying plugins
config/              pinned package lists, dsh runtime lockfile, sample plugin declarations
data/demo/           seed data (simulated)
policies/            regulation sources, rule candidates, APP_CONFIG_DEMO rule set
docs/                architecture, plugin standard, Harness, UI motion
```

Network flow: the browser only talks to `web`. `web` forwards `/api/` to `backend`. The backend's `/mcp` endpoint only accepts loopback connections inside the container and is not exposed. The backend only calls LLM hosts listed in `LLM_ALLOWED_HOSTS`, over HTTPS, with no external fallback provider.

## 3. Requirements

- Docker Engine and Docker Compose v2 (syntax checked with Compose 5.6).
- Building the images needs Internet access: Docker Hub, PyPI, npm, Debian package mirrors. Base images are pinned by digest.
- Running needs access to the LLM gateway. The CPC gateway (`stag-llm-gateway.cpc.vn`) is only reachable from the internal network or over VPN.
- A gateway API key (`CPC_LLM_API_KEY`), taken from your organisation's secret store.

## 4. First deployment

```bash
cd /path/to/SanPham
cp .env.example .env
# Edit .env: set POSTGRES_PASSWORD (letters and digits only), WEB_BIND, WEB_PORT, and the LLM address if not the default.
# For real use: edit data/demo/fixtures.json before the next step (section 1).

export CPC_LLM_API_KEY=...        # set only in the shell session, never write it to a file
docker compose up -d --build
docker compose logs -f backend    # first run: migrations, seed data, bge-m3 embeddings
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
$env:CPC_LLM_API_KEY = "..."
docker compose up -d --build
```

Check after starting:

```bash
curl -s http://127.0.0.1:8080/api/system/status
```

You should see `"app_env": "production"`, `"llm": {..., "secret_present": true, "state": "configured"}`, and `embeddings.e` equal to `embeddings.n`. Then open `http://<WEB_BIND>:<WEB_PORT>` and sign in (sample accounts: `data/demo/README.md`).

On first start (empty database), the backend runs migrations and loads the seed data by itself. Later starts only run missing migrations and publish the module catalogue of the current code. If the key is missing while `AGENT_RUNTIME` is `harness` or `openai`, the backend exits with code 64 instead of silently running without an LLM.

## 5. Configuration

Set these in `.env`. Only `CPC_LLM_API_KEY` is passed as an environment variable when running commands.

| Variable | Default | Meaning |
|---|---|---|
| `POSTGRES_PASSWORD` | (required) | Database password. Letters and digits only. Written to the volume on first initialisation; changing it later means changing it in the database too. |
| `CPC_LLM_API_KEY` | (required for harness/openai) | LLM gateway key. Never write it to a file. |
| `WEB_BIND`, `WEB_PORT` | `127.0.0.1`, `8080` | Address and port the web UI listens on at the host. `0.0.0.0` lets other machines connect. |
| `DB_PORT` | `55432` | Database port, loopback only. Change it if it clashes with another instance on the same machine. |
| `COOKIE_SECURE` | `0` | Set `1` when accessed over HTTPS. Setting `1` while still on http makes sign-in fail. |
| `AGENT_RUNTIME` | `harness` | `harness` (DeepSeek Harness, tools over MCP), `openai` (direct tool-calling loop against the gateway), `mock` (no LLM, only for trying the UI). |
| `LLM_BASE_URL`, `LLM_MODEL`, `LLM_ALLOWED_HOSTS` | CPC gateway, `Qwen/Qwen3.8-27B-FP8` | OpenAI-compatible inference server. The host of `LLM_BASE_URL` must be in `LLM_ALLOWED_HOSTS`. The gateway needs `BAAI/bge-m3` and `BAAI/bge-reranker-v2-m3` for regulation retrieval. |
| `PROMPT_VERSION` | `system_v6` | System prompt version (`backend/app/agent/prompts/`). |
| `HARNESS_REASONING_EFFORT` | empty | Model reasoning effort when running Harness. |
| `APP_ENV` | `production` | `production` locks the "Reset demo data" button and blocks experimental mode. `demo` re-enables the reset button; use only for demonstrations. |
| `RESET_DEMO_ON_START` | `0` | `1` **wipes the database** and reloads sample data on every backend start. Never enable in production. |
| `TTHC_PLUGIN_HOSTS` | empty | External hosts plugins may call, as `code=https://origin`, comma-separated. |
| `TTHC_PLUGIN_SECRET_<NAME>` | empty | Plugin secret set via environment variable. The recommended way is the secret store on the Plugin page. When adding a new variable, add a matching line to `docker-compose.yml`. |
| `TTHC_ATTACH_LINK_HOSTS` | Google Docs/Drive, OneDrive, SharePoint | Domains the assistant may read when a user pastes a document link into the chat. Set empty to disable. |
| `SANPHAM_TAG` | `2026.12.04` | Image tag at build time. |

Other backend variables (timeouts, retry counts, maximum tool steps) have defaults in `backend/app/config.py` and are described in `config/app.example.env`.

## 6. Exposing to the internal network and HTTPS

Recommended: keep `WEB_BIND=127.0.0.1`, put your organisation's HTTPS proxy (nginx, IIS, Traefik) in front of `WEB_PORT`, then set `COOKIE_SECURE=1`. The proxy must forward the `Host` and `X-Forwarded-For` headers and allow a read timeout of 300 seconds or more, because one assistant turn can take a while.

If there is no proxy yet, set `WEB_BIND=0.0.0.0` so other machines can connect directly over http, and keep `COOKIE_SECURE=0`.

## 7. External data plugins

Plugins let a request be checked against other systems (for example a work calendar or ServiceDesk) before it is submitted. Administrators declare plugins on the `/quan-tri/plugin` page, step by step or by asking the assistant to draft one. Activation is always done by a person.

1. Add the external system's host to `TTHC_PLUGIN_HOSTS`, then recreate the backend (section 8).
2. Create the connection secret on the Plugin page, under Connection secrets.
3. Declare the plugin. Declaration standard: `docs/chuan_plugin.md`. Samples: `config/plugin_mau/`.

To try it with the simulated systems: uncomment the last block of `.env.example` when copying it to `.env`, then run `docker compose --profile demo up -d --build`.

## 8. Operations

```bash
docker compose ps
docker compose logs -f backend
docker compose restart backend
docker compose down                 # stop, keep data in volumes
```

Important: every `docker compose up` that recreates the backend must have `CPC_LLM_API_KEY` in the environment. Without it, the backend stops with an error. When only updating the UI, use `--no-deps` so the backend is not touched:

```bash
docker compose up -d --build --no-deps web
```

Updating backend code: back up the database (section 9), replace the code, then `CPC_LLM_API_KEY=... docker compose up -d --build backend`. New migrations run automatically when the backend starts. If the key lives only in the old container and not in your shell session, read it inline, without printing or saving it:

```bash
CPC_LLM_API_KEY="$(docker exec sanpham-backend printenv CPC_LLM_API_KEY)" docker compose up -d --build backend
```

Admin commands inside the backend container:

```bash
docker exec sanpham-backend python -m app.cli status   # database and regulation status
docker exec sanpham-backend python -m app.cli embed    # recompute embeddings for regulation chunks
```

`python -m app.cli seed` wipes the database and reloads sample data. Use it only when you deliberately want to start over, and back up first.

## 9. Backup and restore

Back up two things: the database and the plugin master key volume (`sanpham_pluginkeys`). The master key encrypts the webhook signing keys and connection secrets stored in the database. If this volume is lost, those values can no longer be decrypted and must all be recreated. Store the master key backup separately from the database backup.

```bash
mkdir -p backups
# Database
docker exec sanpham-db pg_dump -U tthc -d tthc -Fc > backups/tthc-$(date +%Y%m%d-%H%M).dump
# Plugin master key
docker run --rm -v sanpham_pluginkeys:/k:ro -v "$PWD/backups":/b alpine tar czf /b/pluginkeys-$(date +%Y%m%d-%H%M).tgz -C /k .
```

Restoring the database (stop the backend first):

```bash
docker compose stop backend
docker exec -i sanpham-db pg_restore -U tthc -d tthc --clean --if-exists < backups/tthc-YYYYMMDD-HHMM.dump
CPC_LLM_API_KEY=... docker compose up -d backend
```

On Windows PowerShell, `>` redirection can change the encoding of binary files. In that case run `pg_dump` with `-f /tmp/tthc.dump` inside the container, then copy it out with `docker cp sanpham-db:/tmp/tthc.dump backups/`.

## 10. Testing and development environment

Requires Python 3.14, Node 24, and Java 21 (for the PDF reading cases). The database comes from `docker compose up -d db` itself; the `tthc_test` database is created when the volume is initialised.

```bash
# Backend
cd backend
python -m venv .venv
.venv/bin/pip install -r ../config/requirements.lock.txt
.venv/bin/pip install --no-deps vendor/deepseek_harness_sdk-0.2.1rc5-py3-none-any.whl   # only for the harness runtime
TEST_DATABASE_URL=postgresql://tthc:<POSTGRES_PASSWORD>@127.0.0.1:55432/tthc_test .venv/bin/python -m pytest -q

# Frontend
cd ../frontend
npm ci
npm run typecheck && npm run test:unit && npm run build
npm run dev                          # http://127.0.0.1:5173, proxies /api to the dev backend (VITE_API_TARGET)
```

On Windows, replace `.venv/bin/` with `.venv\Scripts\`. pytest drops and reloads `tthc_test` on every run and never touches the application's `tthc` database. `tests/test_live_gateway.py` calls the real LLM and needs `KEEP_LLM_KEY=1 CPC_LLM_API_KEY=...`.

Running the dev backend without Docker (mock runtime, no key needed):

```bash
cd backend
DATABASE_URL=postgresql://tthc:<POSTGRES_PASSWORD>@127.0.0.1:55432/tthc_dev APP_ENV=demo AGENT_RUNTIME=mock \
  .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The `tthc_dev` database must be created first (`docker exec sanpham-db createdb -U tthc tthc_dev`) and loaded with `python -m app.cli seed` using the same `DATABASE_URL`. Never point a dev instance at the `tthc` database that serves users.

## 11. Included documentation

The documents below are written in Vietnamese.

- `docs/architecture.md`: architecture, API contract, request state machine.
- `docs/chuan_plugin.md`, `docs/thiet_ke_plugin_rang_buoc.md`: external data plugins and constraint rules.
- `docs/harness.md`: DeepSeek Harness integration over MCP.
- `docs/ui_motion.md`: the assistant's on-screen interaction motion.
- `docs/decisions_and_gaps.md`: deployment decisions and gaps.
- `config/VERSIONS.md`: pinned versions.
- `data/demo/README.md`: sample accounts and test scenarios.
