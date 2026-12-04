# Backend FastAPI + DeepSeek Harness 0.2.1-rc.5 (Linux). Build context: thư mục gốc của repo
# Runtime dsh của rc.5 phát hành qua npm (@deepseek-ai/dsh), chạy bằng Node 24: cài ở stage riêng theo lockfile rồi chép sang.
FROM node:24-slim@sha256:c86ecead9e55a5210ac1727de38a4ca840bf03dcaf34dc9749addbf383b1920c AS dsh
WORKDIR /opt/dsh
COPY config/dsh-rc5/package.json config/dsh-rc5/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && test "$(node_modules/.bin/dsh --version | tail -1)" = "0.2.1-rc.5"

FROM python:3.14-slim@sha256:51dafde81dbdb6ebde285137a295cf18a47ca95234fe388a343719cb97305b3d
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1 PIP_RETRIES=10 PIP_DEFAULT_TIMEOUT=120
WORKDIR /srv/san-pham/backend
COPY --from=dsh /usr/local/bin/node /usr/local/bin/node
COPY --from=dsh /opt/dsh /opt/dsh
ENV DSH_BIN=/opt/dsh/node_modules/.bin/dsh
COPY config/requirements.docker.txt config/harness-requirements-docker.txt /tmp/
COPY backend/vendor/deepseek_harness_sdk-0.2.1rc5-py3-none-any.whl /tmp/vendor/
# Java cho OpenDataLoader PDF (đọc PDF người dùng đính kèm trong khung trợ lý, services/pdf_text.py).
RUN apt-get update && apt-get install -y --no-install-recommends openjdk-21-jre-headless && rm -rf /var/lib/apt/lists/*
RUN pip install -r /tmp/requirements.docker.txt \
 && pip install --no-deps --require-hashes -r /tmp/harness-requirements-docker.txt \
 && test "$($DSH_BIN --version | tail -1)" = "0.2.1-rc.5" \
 && useradd -m -u 10001 app
COPY backend/app ./app
COPY backend/migrations ./migrations
COPY backend/docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
COPY data /srv/san-pham/data
COPY policies /srv/san-pham/policies
RUN chmod +x /usr/local/bin/docker-entrypoint.sh && mkdir -p /data/dsh-home /data/plugin-keys && chmod 700 /data/plugin-keys && chown -R app /data /srv/san-pham
USER app
EXPOSE 8000
ENTRYPOINT ["docker-entrypoint.sh"]
