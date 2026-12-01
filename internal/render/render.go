package render

import (
	"bytes"
	"html/template"
	"io"

	"github.com/tdewolff/minify/v2"
	"github.com/tdewolff/minify/v2/html"
)

var m = minify.New()

func init() {
	m.AddFunc("text/html", html.Minify)
}

func ExecuteTemplate(
	w io.Writer,
	tmpl *template.Template,
	name string,
	data any,
) error {
	var buf bytes.Buffer

	if err := tmpl.ExecuteTemplate(&buf, name, data); err != nil {
		return err
	}

	return m.Minify("text/html", w, &buf)
}
