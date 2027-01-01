pub mod time_util {
    use crate::prelude::*;
    use chrono::{Datelike, NaiveDate, TimeZone, Utc};

    #[derive(serde::Deserialize)]
    pub struct MonthQuery {
        month: Option<String>,
    }

    impl MonthQuery {
        pub fn start(&self) -> Result<i64> {
            let Some(month) = &self.month else {
                return Ok(start_of_current_month());
            };
            let date = NaiveDate::parse_from_str(&format!("{month}-01"), "%Y-%m-%d")
                .map_err(|_| Error::BadRequest("Expected month in YYYY-MM format".into()))?;
            Ok(date.and_hms_opt(0, 0, 0).unwrap().and_utc().timestamp())
        }
    }

    pub fn start_of_current_month() -> i64 {
        let now = Utc::now();
        let start_of_month = Utc.with_ymd_and_hms(now.year(), now.month(), 1, 0, 0, 0);
        start_of_month.earliest().unwrap().timestamp()
    }
}
