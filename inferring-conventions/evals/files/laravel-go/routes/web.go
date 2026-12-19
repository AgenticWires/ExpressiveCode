package routes

import (
	"go.laravel.com/routing"

	"app/handlers/posts"
	"app/handlers/publishedposts"
)

func Web(route *routing.Router) {
	route.Post("/posts", posts.Store)
	route.Post("/posts/{post}/published", publishedposts.Store)
}
