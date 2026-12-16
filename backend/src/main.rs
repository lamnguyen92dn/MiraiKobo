use std::sync::Arc;
use actix_web::{middleware::Logger, web, App, HttpServer};
use tracing::{info, warn};

use miraikobo_backend::config::AppConfig;
use miraikobo_backend::store::memory::MemoryStore;
use miraikobo_backend::store::postgres::PostgresStore;
use miraikobo_backend::store::Store;
use miraikobo_backend::{configure_app, security_headers, AppState};

#[actix_web::main]
async fn main() -> std::io::Result<()> {
    let _ = dotenvy::dotenv();
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,actix_web=info".into()),
        )
        .init();

    let config = AppConfig::from_env();
    let is_prod = std::env::var("APP_ENV")
        .map(|v| v.eq_ignore_ascii_case("production"))
        .unwrap_or(false);

    let store: Arc<dyn Store> = match &config.database_url {
        Some(url) => match PostgresStore::connect_and_migrate(url).await {
            Ok(pg) => {
                info!("Connected to PostgreSQL and ran SQLx migrations");
                Arc::new(pg)
            }
            Err(err) => {
                if is_prod {
                    return Err(std::io::Error::other(format!(
                        "APP_ENV=production requires PostgreSQL: {err}"
                    )));
                }
                warn!("PostgreSQL unavailable ({err}); falling back to seeded in-memory store");
                Arc::new(MemoryStore::seeded())
            }
        },
        None => {
            if is_prod {
                return Err(std::io::Error::new(
                    std::io::ErrorKind::InvalidInput,
                    "APP_ENV=production requires DATABASE_URL",
                ));
            }
            info!("DATABASE_URL not set; running with seeded in-memory store");
            Arc::new(MemoryStore::seeded())
        }
    };

    let bind = format!("{}:{}", config.host, config.port);
    let worker_store = store.clone();
    tokio::spawn(async move {
        let mut ticker = tokio::time::interval(std::time::Duration::from_secs(60));
        ticker.tick().await;
        loop {
            ticker.tick().await;
            if let Ok(ran) = worker_store.run_scheduled_automations().await {
                if ran > 0 {
                    info!("Background worker executed {} scheduled automation rule(s)", ran);
                }
            }
        }
    });

    let state = web::Data::new(AppState {
        config: config.clone(),
        store,
    });

    info!(
        "MiraiKobo Rust backend (Actix-web) listening on http://{}",
        bind
    );

    HttpServer::new(move || {
        App::new()
            .wrap(Logger::default())
            .wrap(security_headers())
            .configure(|c| configure_app(c, state.clone()))
    })
    .bind(&bind)?
    .run()
    .await
}
