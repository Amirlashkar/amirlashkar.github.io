package main

import (
	"bytes"
	"os"
	"path/filepath"
	"testing"
)

func TestBuildPages(t *testing.T) {
	out := filepath.Join(t.TempDir(), "site")
	if err := run(out); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"index.html", "medical.html", "lab.html", "404.html"} {
		data, err := os.ReadFile(filepath.Join(out, name))
		if err != nil {
			t.Fatal(err)
		}
		for _, href := range []string{`href="index.html"`, `href="medical.html"`, `href="lab.html"`} {
			if !bytes.Contains(data, []byte(href)) {
				t.Errorf("%s is missing %s", name, href)
			}
		}
		if bytes.Count(data, []byte(`aria-current="page"`)) != 1 {
			t.Errorf("%s should identify exactly one current page", name)
		}
	}
	lab, err := os.ReadFile(filepath.Join(out, "lab.html"))
	if err != nil {
		t.Fatal(err)
	}
	for _, section := range []string{`id="bookshelf"`, `id="experiments"`, `id="reflections"`} {
		if !bytes.Contains(lab, []byte(section)) {
			t.Errorf("lab.html is missing %s", section)
		}
	}
	if _, err := os.Stat(filepath.Join(out, "static", "art", "year-with-chatgpt-2026.png")); err != nil {
		t.Fatal(err)
	}
}
