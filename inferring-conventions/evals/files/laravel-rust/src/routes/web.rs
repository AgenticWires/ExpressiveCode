use crate::http::handlers::{posts, published_posts};

pub fn routes(route: &mut Router) {
    route.post("/posts", posts::store);
    route.post("/posts/{post}/published", published_posts::store);
}
