package httpx

import (
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"
)

const allowedOrigin = "http://localhost:3000"

func newCORSHandler(t *testing.T) (http.Handler, *bool) {
	t.Helper()
	called := false
	handler := CORS([]string{allowedOrigin})(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		called = true
		w.WriteHeader(http.StatusOK)
	}))
	return handler, &called
}

func TestCORS_AllowedOriginIsReflectedWithCredentials(t *testing.T) {
	handler, called := newCORSHandler(t)

	req := httptest.NewRequest(http.MethodPost, "/v1/auth/login", nil)
	req.Header.Set("Origin", allowedOrigin)
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if !*called {
		t.Fatal("actual request from an allowed origin should reach the next handler")
	}
	if got := rec.Header().Get("Access-Control-Allow-Origin"); got != allowedOrigin {
		t.Fatalf("Access-Control-Allow-Origin = %q, want %q (never *)", got, allowedOrigin)
	}
	if got := rec.Header().Get("Access-Control-Allow-Credentials"); got != "true" {
		t.Fatalf("Access-Control-Allow-Credentials = %q, want true", got)
	}
	if got := rec.Header().Get("Access-Control-Expose-Headers"); got != "X-Request-ID" {
		t.Fatalf("Access-Control-Expose-Headers = %q, want X-Request-ID", got)
	}
	if !slices.Contains(rec.Header().Values("Vary"), "Origin") {
		t.Fatalf("Vary = %v, want it to include Origin", rec.Header().Values("Vary"))
	}
}

func TestCORS_PreflightFromAllowedOriginIsAnsweredWithoutReachingRoutes(t *testing.T) {
	handler, called := newCORSHandler(t)

	req := httptest.NewRequest(http.MethodOptions, "/v1/auth/login", nil)
	req.Header.Set("Origin", allowedOrigin)
	req.Header.Set("Access-Control-Request-Method", http.MethodPost)
	req.Header.Set("Access-Control-Request-Headers", "content-type")
	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, req)

	if *called {
		t.Fatal("preflight should be answered by the middleware, not passed to routes")
	}
	if rec.Code != http.StatusNoContent {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusNoContent)
	}
	if got := rec.Header().Get("Access-Control-Allow-Origin"); got != allowedOrigin {
		t.Fatalf("Access-Control-Allow-Origin = %q, want %q", got, allowedOrigin)
	}
	if got := rec.Header().Get("Access-Control-Allow-Methods"); got == "" {
		t.Fatal("Access-Control-Allow-Methods is empty on preflight")
	}
	if got := rec.Header().Get("Access-Control-Allow-Headers"); got != "Content-Type, X-Request-ID" {
		t.Fatalf("Access-Control-Allow-Headers = %q, want Content-Type, X-Request-ID", got)
	}
}

func TestCORS_DisallowedOriginGetsNoCORSHeaders(t *testing.T) {
	for _, method := range []string{http.MethodPost, http.MethodOptions} {
		t.Run(method, func(t *testing.T) {
			handler, called := newCORSHandler(t)

			req := httptest.NewRequest(method, "/v1/auth/login", nil)
			req.Header.Set("Origin", "http://evil.example")
			req.Header.Set("Access-Control-Request-Method", http.MethodPost)
			rec := httptest.NewRecorder()
			handler.ServeHTTP(rec, req)

			if !*called {
				t.Fatal("request from a disallowed origin should pass through untouched")
			}
			if got := rec.Header().Get("Access-Control-Allow-Origin"); got != "" {
				t.Fatalf("Access-Control-Allow-Origin = %q, want it absent", got)
			}
			if got := rec.Header().Get("Access-Control-Allow-Credentials"); got != "" {
				t.Fatalf("Access-Control-Allow-Credentials = %q, want it absent", got)
			}
		})
	}
}

func TestCORS_SameOriginRequestIsUntouched(t *testing.T) {
	handler, called := newCORSHandler(t)

	rec := httptest.NewRecorder()
	handler.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/healthz", nil))

	if !*called {
		t.Fatal("request without Origin should reach the next handler")
	}
	if len(rec.Header()) != 0 {
		t.Fatalf("request without Origin got headers %v, want none from CORS", rec.Header())
	}
}

func TestParseAllowedOrigins(t *testing.T) {
	got, err := ParseAllowedOrigins(" http://localhost:3000, http://192.168.1.85:3000/ ,,https://bgl.example ")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	want := []string{"http://localhost:3000", "http://192.168.1.85:3000", "https://bgl.example"}
	if !slices.Equal(got, want) {
		t.Fatalf("origins = %v, want %v", got, want)
	}

	for _, raw := range []string{"", " , ", "*", "localhost:3000", "http://localhost:3000/app", "ftp://localhost", "http://"} {
		if _, err := ParseAllowedOrigins(raw); err == nil {
			t.Errorf("ParseAllowedOrigins(%q) = nil error, want rejection", raw)
		}
	}
}
