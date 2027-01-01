// Package server defines the HTTP routes of the ingestion service.
package server

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

// New returns the HTTP handler with every route registered.
func New() http.Handler {
	router := gin.New()
	router.Use(gin.Recovery())

	router.GET("/healthz", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	return router
}
