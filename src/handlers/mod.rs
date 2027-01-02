use crate::repository::Repository;
use actix_files as fs;
use actix_web::{
    dev::{fn_service, ServiceRequest},
    http::header::{HeaderValue, CACHE_CONTROL},
    web::{scope, Data, ServiceConfig},
};
use std::sync::Arc;

mod budgets;
mod expenditures;
mod expense_categories;
pub use budgets::*;
pub use expenditures::*;
pub use expense_categories::*;

pub fn api_config(repo: impl Repository + 'static) -> impl FnOnce(&mut ServiceConfig) {
    let repo_arc: Arc<dyn Repository> = Arc::new(repo);
    let repo_data: Data<dyn Repository> = Data::from(repo_arc);
    |cfg: &mut ServiceConfig| {
        cfg.app_data(repo_data)
            .service(
                scope("/api/v1")
                    .service(get_budgets)
                    .service(get_budget)
                    .service(create_budget)
                    .service(update_budget)
                    .service(get_category)
                    .service(create_category)
                    .service(update_category)
                    .service(delete_category)
                    .service(create_expenditure)
                    .service(update_expenditure)
                    .service(delete_expenditure)
                    .service(get_expenditures)
                    .service(get_expenditure),
            )
            .service(
                fs::Files::new("/", "./client/build")
                    // Send the root and explicit index through the same handler as deep links.
                    .path_filter(|path, _| {
                        !path.as_os_str().is_empty() && path != std::path::Path::new("index.html")
                    })
                    .default_handler(fn_service(|req: ServiceRequest| async {
                        let file = fs::NamedFile::open("./client/build/index.html")?;
                        let mut response = file.into_response(req.request());
                        response
                            .headers_mut()
                            .insert(CACHE_CONTROL, HeaderValue::from_static("no-cache"));
                        Ok(req.into_response(response))
                    })),
            );
    }
}

#[cfg(test)]
pub mod test_prelude {
    pub use super::api_config;
    pub use crate::{
        db::{Db, MIGRATOR},
        prelude::*,
        repository::{DatabaseRepository, Repository},
    };
    pub use actix_web::{http::StatusCode, test, web::ServiceConfig, App};
    pub use sqlx::SqlitePool;

    pub async fn test_config_with_pool(pool: sqlx::SqlitePool) -> impl FnOnce(&mut ServiceConfig) {
        let db = Db::new(pool);
        let repo = DatabaseRepository::new(db);
        api_config(repo)
    }

    // Setup the API config with an in-memory database
    pub async fn test_config() -> impl FnOnce(&mut ServiceConfig) {
        let repo = init_repo().await.unwrap();
        api_config(repo)
    }

    pub async fn init_repo() -> Result<DatabaseRepository> {
        let db = Db::connect("sqlite://:memory:").await?;
        Ok(DatabaseRepository::new(db))
    }
}
