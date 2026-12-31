//go:build windows

// Ba Bị: gói game web thành một file .exe. Tự mở máy chủ nội bộ 127.0.0.1 rồi hiện cửa sổ WebView2 (có sẵn trên Windows 10/11).
// Máy không có WebView2 thì mở bằng trình duyệt mặc định.
package main

import (
	"embed"
	"io/fs"
	"mime"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
	"unsafe"

	webview2 "github.com/jchv/go-webview2"
)

//go:embed all:game
var tep embed.FS

const congCoDinh = "127.0.0.1:19890" // cổng cố định để giữ được phần đã lưu (localStorage theo địa chỉ)

func main() {
	for k, v := range map[string]string{".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png", ".mp3": "audio/mpeg", ".bin": "application/octet-stream", ".woff2": "font/woff2"} {
		_ = mime.AddExtensionType(k, v)
	}
	goc, err := fs.Sub(tep, "game")
	if err != nil {
		bao("Không đọc được dữ liệu game: " + err.Error())
		return
	}
	l, err := net.Listen("tcp", congCoDinh)
	if err != nil {
		bao("Game có vẻ đang mở rồi (cổng " + congCoDinh + " đang bận). Hãy đóng cửa sổ cũ rồi mở lại.")
		return
	}
	go func() { _ = http.Serve(l, http.FileServer(http.FS(goc))) }()
	url := "http://" + congCoDinh + "/"

	luu, _ := os.UserConfigDir()
	thuMuc := filepath.Join(luu, "BaBi")
	_ = os.MkdirAll(thuMuc, 0o755)
	// cho phép phát tiếng ngay, dùng card màn hình rời nếu có
	_ = os.Setenv("WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS", "--autoplay-policy=no-user-gesture-required --force_high_performance_gpu")
	w := webview2.NewWithOptions(webview2.WebViewOptions{AutoFocus: true, DataPath: thuMuc, WindowOptions: webview2.WindowOptions{Title: "Ba Bị", Width: 1600, Height: 900, Center: true}})
	if w != nil {
		defer w.Destroy()
		phongTo(uintptr(w.Window()))
		w.Navigate(url)
		w.Run()
		return
	}
	cmd := exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	if cmd.Start() != nil {
		bao("Hãy mở trình duyệt và vào " + url)
	} else {
		bao("Máy chưa có WebView2 nên game mở bằng trình duyệt.\nGiữ hộp thoại này mở trong lúc chơi, bấm OK khi muốn thoát.")
	}
	time.Sleep(200 * time.Millisecond)
}

func bao(s string) {
	t, _ := syscall.UTF16PtrFromString(s)
	c, _ := syscall.UTF16PtrFromString("Ba Bị")
	_, _, _ = syscall.NewLazyDLL("user32.dll").NewProc("MessageBoxW").Call(0, uintptr(unsafe.Pointer(t)), uintptr(unsafe.Pointer(c)), 0x40)
}

func phongTo(h uintptr) { _, _, _ = syscall.NewLazyDLL("user32.dll").NewProc("ShowWindow").Call(h, 3) }
