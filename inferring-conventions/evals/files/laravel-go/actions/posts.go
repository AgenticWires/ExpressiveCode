package actions

import (
	"context"

	"app/models"
)

func CreatePost(ctx context.Context, title string) (*models.Post, error) {
	return &models.Post{Title: title}, nil
}

func PublishPost(ctx context.Context, post *models.Post) error {
	return nil
}
