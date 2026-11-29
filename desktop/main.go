package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"
	"syscall"
	"time"
)

//go:embed all:dist
var dist embed.FS

func main() {
	content, err := fs.Sub(dist, "dist")
	if err != nil {
		fatal(err)
	}
	if existing := runningURL(); existing != "" {
		openWindow(existing)
		return
	}

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		fatal(err)
	}
	port := listener.Addr().(*net.TCPAddr).Port
	writePort(port)
	defer clearPort()

	go func() {
		_ = http.Serve(listener, spaHandler(content))
	}()
	waitUntilReady(listener.Addr().String())

	url := "http://127.0.0.1:" + strconv.Itoa(port)
	openWindow(url)
	waitUntilQuit()
}

func supportDir() string {
	if runtime.GOOS == "darwin" {
		home, err := os.UserHomeDir()
		if err == nil {
			return filepath.Join(home, "Library", "Application Support", "Nana")
		}
	}
	cache, err := os.UserCacheDir()
	if err != nil {
		cache = os.TempDir()
	}
	return filepath.Join(cache, "nana")
}

func portFile() string {
	return filepath.Join(supportDir(), "nana.port")
}

func writePort(port int) {
	_ = os.MkdirAll(supportDir(), 0o755)
	_ = os.WriteFile(portFile(), []byte(strconv.Itoa(port)), 0o644)
}

func clearPort() {
	_ = os.Remove(portFile())
}

func runningURL() string {
	data, err := os.ReadFile(portFile())
	if err != nil {
		return ""
	}
	port := strings.TrimSpace(string(data))
	conn, err := net.DialTimeout("tcp", "127.0.0.1:"+port, 300*time.Millisecond)
	if err != nil {
		return ""
	}
	conn.Close()
	return "http://127.0.0.1:" + port
}

func waitUntilReady(address string) {
	deadline := time.Now().Add(2 * time.Second)
	for {
		conn, err := net.DialTimeout("tcp", address, 100*time.Millisecond)
		if err == nil {
			conn.Close()
			return
		}
		if time.Now().After(deadline) {
			return
		}
		time.Sleep(20 * time.Millisecond)
	}
}

func openWindow(url string) {
	if runtime.GOOS != "darwin" {
		fmt.Println(url)
		return
	}
	profile := filepath.Join(supportDir(), "window")
	_ = os.MkdirAll(profile, 0o755)
	args := []string{
		"--app=" + url,
		"--window-size=460,920",
		"--user-data-dir=" + profile,
		"--no-first-run",
		"--no-default-browser-check",
	}
	for _, app := range []string{"Google Chrome", "Microsoft Edge", "Brave Browser", "Chromium"} {
		if _, err := os.Stat("/Applications/" + app + ".app"); err != nil {
			continue
		}
		_ = exec.Command("open", append([]string{"-na", app, "--args"}, args...)...).Start()
		return
	}
	_ = exec.Command("open", url).Start()
}

func waitUntilQuit() {
	if runtime.GOOS == "darwin" {
		script := `display dialog "Nana 달력이 열려 있습니다." & return & "이 창에서 종료를 누르면 달력도 닫힙니다." buttons {"종료"} default button "종료" with title "Nana"`
		if exec.Command("osascript", "-e", script).Run() == nil {
			return
		}
	}
	signals := make(chan os.Signal, 1)
	signal.Notify(signals, syscall.SIGINT, syscall.SIGTERM)
	<-signals
}

func fatal(err error) {
	fmt.Fprintln(os.Stderr, err)
	os.Exit(1)
}
