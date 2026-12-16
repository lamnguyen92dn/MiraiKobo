use std::env;

#[derive(Clone, Debug)]
pub struct AppConfig {
    pub host: String,
    pub port: u16,
    pub app_env: String,
    pub database_url: Option<String>,
    pub cookie_secure: bool,
    pub langbot_url: String,
    pub langbot_api_key: Option<String>,
    pub upload_dir: String,
}

impl AppConfig {
    pub fn from_env() -> Self {
        let host = env::var("HOST").unwrap_or_else(|_| "127.0.0.1".to_string());
        let port = env::var("PORT")
            .ok()
            .and_then(|v| v.parse::<u16>().ok())
            .unwrap_or(8000);
        let app_env = env::var("APP_ENV").unwrap_or_else(|_| "development".to_string());
        let database_url = env::var("DATABASE_URL")
            .ok()
            .filter(|v| !v.trim().is_empty());
        let cookie_secure = env::var("COOKIE_SECURE")
            .map(|v| v == "1" || v.eq_ignore_ascii_case("true"))
            .unwrap_or(false);
        let langbot_url =
            env::var("LANGBOT_URL").unwrap_or_else(|_| "http://127.0.0.1:5300".to_string());
        let langbot_api_key = env::var("LANGBOT_API_KEY")
            .ok()
            .filter(|v| !v.trim().is_empty());
        let upload_dir =
            env::var("UPLOAD_DIR").unwrap_or_else(|_| "./uploads".to_string());

        Self {
            host,
            port,
            app_env,
            database_url,
            cookie_secure,
            langbot_url,
            langbot_api_key,
            upload_dir,
        }
    }
}
