package main

import (
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"testing/fstest"
)

func TestSPAServesFilesAndFallsBack(t *testing.T) {
	content := fstest.MapFS{
		"index.html":   &fstest.MapFile{Data: []byte("home")},
		"_expo/app.js": &fstest.MapFile{Data: []byte("script")},
	}
	server := httptest.NewServer(spaHandler(content))
	defer server.Close()

	home := get(t, server.URL+"/")
	if home != "home" {
		t.Fatalf("home = %q", home)
	}
	script := get(t, server.URL+"/_expo/app.js")
	if script != "script" {
		t.Fatalf("script = %q", script)
	}
	route := get(t, server.URL+"/album")
	if route != "home" {
		t.Fatalf("album fallback = %q", route)
	}
}

func get(t *testing.T, url string) string {
	t.Helper()
	response, err := http.Get(url)
	if err != nil {
		t.Fatal(err)
	}
	defer response.Body.Close()
	body, err := io.ReadAll(response.Body)
	if err != nil {
		t.Fatal(err)
	}
	return strings.TrimSpace(string(body))
}
