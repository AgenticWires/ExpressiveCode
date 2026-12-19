package posts

import (
	"go.laravel.com/web"

	"app/actions"
)

func Store(r *web.Request) *web.Response {
	post, _ := actions.CreatePost(r.Context(), r.Input("title"))
	return web.JSON(post)
}
