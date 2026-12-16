# Multi-stage Rust Actix-web + SQLx build
FROM rust:bookworm AS builder
WORKDIR /app
COPY backend/Cargo.toml backend/Cargo.lock* ./
COPY backend/migrations ./migrations
COPY backend/src ./src
RUN --mount=type=cache,target=/usr/local/cargo/registry \
    --mount=type=cache,target=/app/target \
    cargo build --release && cp /app/target/release/miraikobo-backend /usr/local/bin/miraikobo-backend-bin

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /usr/local/bin/miraikobo-backend-bin /usr/local/bin/miraikobo-backend
EXPOSE 8000
ENV HOST=0.0.0.0
ENV PORT=8000
CMD ["miraikobo-backend"]
