use crate::actions::posts;

pub async fn store(input: Valid<StorePost>) -> Json<Post> {
    Json(posts::create_post(input.title.clone()).await)
}
