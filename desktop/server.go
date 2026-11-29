package main

import (
	"io/fs"
	"net/http"
	"path"
	"strings"
)

func spaHandler(content fs.FS) http.Handler {
	files := http.FileServer(http.FS(content))
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if fileExists(content, r.URL.Path) {
			files.ServeHTTP(w, r)
			return
		}
		clone := r.Clone(r.Context())
		clone.URL.Path = "/"
		files.ServeHTTP(w, clone)
	})
}

func fileExists(content fs.FS, urlPath string) bool {
	if urlPath == "/" {
		return true
	}
	name := strings.TrimPrefix(path.Clean("/"+urlPath), "/")
	if name == "" || strings.Contains(name, "..") {
		return false
	}
	file, err := content.Open(name)
	if err != nil {
		return false
	}
	file.Close()
	return true
}
