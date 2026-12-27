// Command cv-site renders a static CV website from data/cv.json and the
// templates in templates/, then copies the static/ assets into the output
// directory. The output directory (default "dist") is what GitHub Pages serves.
package main

import (
	"bytes"
	"embed"
	"encoding/json"
	"flag"
	"fmt"
	"html/template"
	"io/fs"
	"log"
	"os"
	"path/filepath"
	"strings"
)

//go:embed templates/*.html data/*.json static
var assets embed.FS

type Experience struct {
	Role   string   `json:"role"`
	Org    string   `json:"org"`
	Meta   string   `json:"meta"`
	Period string   `json:"period"`
	Points []string `json:"points"`
}

type Award struct {
	Title  string `json:"title"`
	Issuer string `json:"issuer"`
	Year   string `json:"year"`
}

type Project struct {
	Name        string   `json:"name"`
	Period      string   `json:"period"`
	Description string   `json:"description"`
	Tags        []string `json:"tags"`
	LinkLabel   string   `json:"link_label"`
	LinkURL     string   `json:"link_url"`
}

type Education struct {
	School string `json:"school"`
	Degree string `json:"degree"`
	Period string `json:"period"`
}

type AdditionalStudy struct {
	Name  string `json:"name"`
	Where string `json:"where"`
	Year  string `json:"year"`
}

type SkillGroup struct {
	Group string   `json:"group"`
	Items []string `json:"items"`
}

type Variant struct {
	Key            string            `json:"key"`
	Label          string            `json:"label"`
	Role           string            `json:"role"`
	Focus          string            `json:"focus"`
	Summary        string            `json:"summary"`
	ProjectsTitle  string            `json:"projects_title"`
	Projects       []Project         `json:"projects"`
	EducationTitle string            `json:"education_title"`
	Education      []Education       `json:"education"`
	Additional     []AdditionalStudy `json:"additional"`
	Skills         []SkillGroup      `json:"skills"`
	PDF            string            `json:"pdf"`
}

type CV struct {
	Name          string       `json:"name"`
	Updated       string       `json:"updated"`
	Location      string       `json:"location"`
	Email         string       `json:"email"`
	GitHubURL     string       `json:"github_url"`
	GitHubLabel   string       `json:"github_label"`
	LinkedInURL   string       `json:"linkedin_url"`
	LinkedInLabel string       `json:"linkedin_label"`
	Experience    []Experience `json:"experience"`
	Awards        []Award      `json:"awards"`
	Variants      []Variant    `json:"variants"`
}

// VariantLink is one entry of the Applied ML / Medical AI switch.
type VariantLink struct {
	Key     string
	Label   string
	Href    string
	Current bool
}

// Page is the template input for one variant of the CV.
type Page struct {
	CV      CV
	Variant Variant
	Links   []VariantLink
}

func main() {
	out := flag.String("out", "dist", "output directory")
	flag.Parse()

	if err := run(*out); err != nil {
		log.Fatalf("cv-site: %v", err)
	}
	fmt.Printf("built site in %s/\n", *out)
}

func run(out string) error {
	// Guard against wiping a directory we did not mean to touch.
	clean := filepath.Clean(out)
	if clean == "." || clean == "/" || clean == ".." || strings.HasPrefix(clean, ".."+string(filepath.Separator)) {
		return fmt.Errorf("refusing to use unsafe output directory %q", out)
	}

	raw, err := assets.ReadFile("data/cv.json")
	if err != nil {
		return fmt.Errorf("read data: %w", err)
	}
	var cv CV
	if err := json.Unmarshal(raw, &cv); err != nil {
		return fmt.Errorf("parse data/cv.json: %w", err)
	}
	if len(cv.Variants) == 0 {
		return fmt.Errorf("data/cv.json has no variants")
	}

	tmpl, err := template.New("index.html").Funcs(template.FuncMap{
		"join": strings.Join,
		"initials": func(name string) string {
			var out []rune
			for _, word := range strings.Fields(name) {
				r := []rune(word)
				if len(r) > 0 {
					out = append(out, r[0])
				}
			}
			return strings.ToUpper(string(out))
		},
	}).ParseFS(assets, "templates/*.html")
	if err != nil {
		return fmt.Errorf("parse templates: %w", err)
	}

	pages := make([][]byte, len(cv.Variants))
	for i, v := range cv.Variants {
		links := make([]VariantLink, len(cv.Variants))
		for j, o := range cv.Variants {
			href := "index.html"
			if j > 0 {
				href = o.Key + ".html"
			}
			links[j] = VariantLink{Key: o.Key, Label: o.Label, Href: href, Current: i == j}
		}
		var buf bytes.Buffer
		if err := tmpl.ExecuteTemplate(&buf, "index.html", Page{CV: cv, Variant: v, Links: links}); err != nil {
			return fmt.Errorf("render %s: %w", v.Key, err)
		}
		pages[i] = buf.Bytes()
	}

	if err := os.RemoveAll(clean); err != nil {
		return fmt.Errorf("clean output: %w", err)
	}
	if err := os.MkdirAll(clean, 0o755); err != nil {
		return fmt.Errorf("create output: %w", err)
	}
	for i, v := range cv.Variants {
		name := "index.html"
		if i > 0 {
			name = v.Key + ".html"
		}
		if err := os.WriteFile(filepath.Join(clean, name), pages[i], 0o644); err != nil {
			return fmt.Errorf("write %s: %w", name, err)
		}
	}
	// GitHub Pages serves unknown paths from /404.html; point them at the
	// default CV page.
	if err := os.WriteFile(filepath.Join(clean, "404.html"), pages[0], 0o644); err != nil {
		return fmt.Errorf("write 404.html: %w", err)
	}
	// We ship hand-written static files; tell GitHub Pages to skip Jekyll.
	if err := os.WriteFile(filepath.Join(clean, ".nojekyll"), nil, 0o644); err != nil {
		return fmt.Errorf("write .nojekyll: %w", err)
	}

	err = fs.WalkDir(assets, "static", func(path string, d fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		rel, err := filepath.Rel("static", path)
		if err != nil {
			return err
		}
		dst := filepath.Join(clean, "static", rel)
		if d.IsDir() {
			return os.MkdirAll(dst, 0o755)
		}
		data, err := assets.ReadFile(path)
		if err != nil {
			return fmt.Errorf("read embedded %s: %w", path, err)
		}
		if err := os.MkdirAll(filepath.Dir(dst), 0o755); err != nil {
			return err
		}
		return os.WriteFile(dst, data, 0o644)
	})
	if err != nil {
		return fmt.Errorf("copy static assets: %w", err)
	}

	return nil
}
