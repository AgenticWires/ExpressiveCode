package publishedposts

import (
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

func Store(r *web.Request) *web.Response {
	_ = actions.PublishPost(r.Context(), &models.Post{})
	return web.NoContent()
}
