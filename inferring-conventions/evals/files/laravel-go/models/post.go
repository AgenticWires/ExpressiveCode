package models

import "time"

type Post struct {
	ID          int64      `json:"id"`
	Title       string     `json:"title"`
	PublishedAt *time.Time `json:"published_at"`
}
