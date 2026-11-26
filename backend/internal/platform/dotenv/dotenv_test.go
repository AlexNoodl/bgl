package dotenv

import (
	"os"
	"path/filepath"
	"testing"
)

func withTempDotenv(t *testing.T, content string) {
	t.Helper()
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, ".env"), []byte(content), 0o644); err != nil {
		t.Fatal(err)
	}
	oldWd, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	if err := os.Chdir(dir); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.Chdir(oldWd) })
}

func TestLoad_SetsUnsetVars(t *testing.T) {
	withTempDotenv(t, "FOO=bar\nBAZ=qux\n")
	os.Unsetenv("FOO")
	os.Unsetenv("BAZ")

	Load()

	if got := os.Getenv("FOO"); got != "bar" {
		t.Fatalf("FOO = %q, want bar", got)
	}
	if got := os.Getenv("BAZ"); got != "qux" {
		t.Fatalf("BAZ = %q, want qux", got)
	}
}

func TestLoad_DoesNotOverrideRealEnv(t *testing.T) {
	withTempDotenv(t, "FOO=from-file\n")
	os.Setenv("FOO", "from-real-env")
	defer os.Unsetenv("FOO")

	Load()

	if got := os.Getenv("FOO"); got != "from-real-env" {
		t.Fatalf("FOO = %q, want from-real-env (real env must win)", got)
	}
}

func TestLoad_SkipsCommentsAndBlankLines(t *testing.T) {
	withTempDotenv(t, "# comment\n\nFOO=bar\n   \n# another\nBAZ=qux\n")
	os.Unsetenv("FOO")
	os.Unsetenv("BAZ")

	Load()

	if got := os.Getenv("FOO"); got != "bar" {
		t.Fatalf("FOO = %q, want bar", got)
	}
	if got := os.Getenv("BAZ"); got != "qux" {
		t.Fatalf("BAZ = %q, want qux", got)
	}
}

func TestLoad_StripsQuotes(t *testing.T) {
	withTempDotenv(t, `FOO="double quoted"`+"\n"+`BAR='single quoted'`+"\n")
	os.Unsetenv("FOO")
	os.Unsetenv("BAR")

	Load()

	if got := os.Getenv("FOO"); got != "double quoted" {
		t.Fatalf("FOO = %q, want %q", got, "double quoted")
	}
	if got := os.Getenv("BAR"); got != "single quoted" {
		t.Fatalf("BAR = %q, want %q", got, "single quoted")
	}
}

func TestLoad_MissingFileIsNoop(t *testing.T) {
	dir := t.TempDir()
	oldWd, err := os.Getwd()
	if err != nil {
		t.Fatal(err)
	}
	if err := os.Chdir(dir); err != nil {
		t.Fatal(err)
	}
	defer func() { _ = os.Chdir(oldWd) }()

	// No .env written here — Load must not panic or error out.
	Load()
}

func TestLoad_IgnoresMalformedLines(t *testing.T) {
	withTempDotenv(t, "NOEQUALSIGN\nFOO=bar\n=novalue\n")
	os.Unsetenv("FOO")

	Load()

	if got := os.Getenv("FOO"); got != "bar" {
		t.Fatalf("FOO = %q, want bar", got)
	}
}
