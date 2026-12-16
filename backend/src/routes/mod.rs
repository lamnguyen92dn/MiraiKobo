pub mod auth;
pub mod data_sources;
pub mod domain;
pub mod langbot;
pub mod packs;
pub mod system;
pub mod tables;
pub mod tasks;
pub mod workspace;

use actix_web::web;

pub fn configure_api(cfg: &mut web::ServiceConfig) {
    cfg.service(
        web::scope("/api")
            .configure(system::routes)
            .configure(auth::routes)
            .configure(workspace::routes)
            .configure(data_sources::routes)
            .configure(tables::routes)
            .configure(packs::routes)
            .configure(langbot::routes)
            .configure(tasks::routes)
            .configure(domain::routes),
    );
}
