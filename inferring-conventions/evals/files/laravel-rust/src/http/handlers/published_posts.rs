use crate::actions::posts;

pub async fn store(post: Post) -> NoContent {
    posts::publish_post(&post).await;
    NoContent
}
