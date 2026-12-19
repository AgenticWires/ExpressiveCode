use crate::models::Post;

pub async fn create_post(title: String) -> Post {
    Post { id: 0, title }
}

pub async fn publish_post(post: &Post) {}
