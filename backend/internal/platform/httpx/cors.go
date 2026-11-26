package httpx

import (
	"fmt"
	"net/http"
	"net/url"
	"strings"
)

// DefaultCORSAllowedOrigins — значение CORS_ALLOWED_ORIGINS, если переменная не задана: `next dev` на MacBook.
const DefaultCORSAllowedOrigins = "http://localhost:3000"

const (
	corsAllowedMethods = "GET, POST, PUT, PATCH, DELETE"
	corsAllowedHeaders = "Content-Type, X-Request-ID"
	corsExposedHeaders = "X-Request-ID"
	corsMaxAgeSeconds  = "600"
)

// ParseAllowedOrigins разбирает CORS_ALLOWED_ORIGINS (origin через запятую) и отклоняет всё, что не является
// точным origin вида scheme://host[:port]. `*` недопустим: с Access-Control-Allow-Credentials браузер его не принимает,
// а сессия (bgl_session) без credentials не работает.
func ParseAllowedOrigins(raw string) ([]string, error) {
	var origins []string
	for _, part := range strings.Split(raw, ",") {
		origin := strings.TrimSuffix(strings.TrimSpace(part), "/")
		if origin == "" {
			continue
		}
		if origin == "*" {
			return nil, fmt.Errorf("CORS origin %q is not allowed together with credentials, list exact origins instead", origin)
		}
		u, err := url.Parse(origin)
		if err != nil || (u.Scheme != "http" && u.Scheme != "https") || u.Host == "" || u.Path != "" || u.RawQuery != "" || u.Fragment != "" || u.User != nil {
			return nil, fmt.Errorf("CORS origin %q must look like scheme://host[:port]", origin)
		}
		origins = append(origins, origin)
	}
	if len(origins) == 0 {
		return nil, fmt.Errorf("no CORS origins configured")
	}
	return origins, nil
}

// CORS разрешает кросс-origin запросы с credentials только с origin из allowedOrigins: origin отражается явно
// в Access-Control-Allow-Origin. Preflight (OPTIONS с Access-Control-Request-Method) от разрешённого origin
// отвечается здесь же, не доходя до сессии и маршрутов. Запросы с чужих origin проходят дальше без CORS-заголовков —
// ответ им отдаётся как обычно, но браузер не даст странице его прочитать.
func CORS(allowedOrigins []string) func(http.Handler) http.Handler {
	allowed := make(map[string]struct{}, len(allowedOrigins))
	for _, origin := range allowedOrigins {
		allowed[origin] = struct{}{}
	}

	return func(next http.Handler) http.Handler {
		return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			origin := r.Header.Get("Origin")
			if origin == "" {
				next.ServeHTTP(w, r)
				return
			}

			w.Header().Add("Vary", "Origin")

			if _, ok := allowed[origin]; !ok {
				next.ServeHTTP(w, r)
				return
			}

			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Access-Control-Allow-Credentials", "true")

			if r.Method == http.MethodOptions && r.Header.Get("Access-Control-Request-Method") != "" {
				w.Header().Add("Vary", "Access-Control-Request-Method")
				w.Header().Add("Vary", "Access-Control-Request-Headers")
				w.Header().Set("Access-Control-Allow-Methods", corsAllowedMethods)
				w.Header().Set("Access-Control-Allow-Headers", corsAllowedHeaders)
				w.Header().Set("Access-Control-Max-Age", corsMaxAgeSeconds)
				w.WriteHeader(http.StatusNoContent)
				return
			}

			w.Header().Set("Access-Control-Expose-Headers", corsExposedHeaders)
			next.ServeHTTP(w, r)
		})
	}
}
