package generator

import (
	"encoding/xml"
	"fmt"
	"html"
	"html/template"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
    "strconv"

	"blog/internal/model"
	//"blog/internal/utils"
	"blog/internal/db"
	"blog/internal/render"
)

const articlesPerPage = 16

var defaultSubject = model.Subject{
	Title: "Default",
	Slug:  "default",
}

func writeFileAtomic(filename string, write func(f *os.File) error) error {
	dir := filepath.Dir(filename)

	tmp, err := os.CreateTemp(dir, filepath.Base(filename)+".tmp-*")
	if err != nil {
		return err
	}

	tmpName := tmp.Name()

	defer func() {
		if tmp != nil {
			tmp.Close()
			os.Remove(tmpName)
		}
	}()

	if err := write(tmp); err != nil {
		return err
	}

	if err := tmp.Sync(); err != nil {
		return err
	}

	// 🔥 set correct permissions BEFORE rename
	if err := tmp.Chmod(0644); err != nil {
		return err
	}

	if err := tmp.Close(); err != nil {
		return err
	}

	tmp = nil

	return os.Rename(tmpName, filename)
}

func (g *Generator) BuildSubjectMap() map[int64]model.Subject {
	m := make(map[int64]model.Subject, len(g.Subjects))
	for _, s := range g.Subjects {
		m[s.Id] = s
	}
	return m
}

func (g *Generator) BuildArticleViews() []model.ArticleView {
	subjectMap := g.BuildSubjectMap()

	views := make([]model.ArticleView, 0, len(g.Articles))

	for i := range g.Articles {
		a := &g.Articles[i]

		subject, ok := subjectMap[a.SubjectId]
		if !ok {
			panic(fmt.Sprintf("subject %d not found", a.SubjectId))
		}

		views = append(views, model.ArticleView{
			ID:        a.ID,
			Title:     a.Title,
			TitleURL:  a.TitleURL,
			SubjectId: a.SubjectId,
			Slug:      subject.Slug,
			IsPublic:  a.IsPublic,
			HTML:      template.HTML(a.HTML),
			CreatedAt: a.CreatedAt,
		})
	}

	return views
}

func (g *Generator) BuildArticleViewsForSubject(subject_id int64) []model.ArticleView {
	subjectMap := g.BuildSubjectMap()

	views := make([]model.ArticleView, 0, len(g.Articles))

	for i := range g.Articles {
		a := &g.Articles[i]

		if a.SubjectId != subject_id {
			continue
		}

		subject, ok := subjectMap[a.SubjectId]
		if !ok {
			panic(fmt.Sprintf("subject %d not found", a.SubjectId))
		}

		views = append(views, model.ArticleView{
			ID:        a.ID,
			Title:     a.Title,
			TitleURL:  a.TitleURL,
			SubjectId: a.SubjectId,
			Slug:      subject.Slug,
			IsPublic:  a.IsPublic,
			HTML:      template.HTML(a.HTML),
			CreatedAt: a.CreatedAt,
		})
	}

	return views
}

var htmlTagRe = regexp.MustCompile(`<[^>]+>`)

func excerpt(htmlContent string, words int) string {
	// 1. Strip HTML tags
	text := htmlTagRe.ReplaceAllString(htmlContent, "")
	text = html.UnescapeString(text)

	// 2. Normalize whitespace
	fields := strings.Fields(text)
	if len(fields) <= words {
		return strings.Join(fields, " ")
	}

	// 3. Cut + ellipsis
	return strings.Join(fields[:words], " ") + "…"
}

//func excerpt(htmlContent string, maxChars int) string {
//    // Strip HTML tags
//    text := htmlTagRe.ReplaceAllString(htmlContent, "")
//    text = html.UnescapeString(text)
//
//    // Normalize whitespace
//    text = strings.Join(strings.Fields(text), " ")
//
//    // Convert to runes to handle Unicode
//    chars := []rune(text)
//
//    if len(chars) <= maxChars {
//        return text
//    }
//
//    // Truncate and add ellipsis
//    return strings.TrimSpace(string(chars[:maxChars])) + "…"
//}

type Generator struct {
	AuthorContent template.HTML
	ArticleRepo   db.ArticleRepo
	SubjectRepo   db.SubjectRepo
	Articles      []model.Article
	Subjects      []model.Subject
	OutDir        string
}


type PaginationLink struct {
    Number   int
    URL      string
    Active   bool
    Ellipsis bool
}

type IndexView struct {
    Articles      []model.ArticleView
    Subjects      []model.Subject
    ActiveSubject string

    CurrentPage int
    TotalPages  int
    PrevURL     string
    NextURL     string

    Pages        []PaginationLink
    MediumPages  []PaginationLink
    CompactPages []PaginationLink
}

func paginationLinks(
    current int,
    total int,
    limit int,
    pageURL func(int) string,
) []PaginationLink {

    links := make([]PaginationLink, 0, limit)

    addPage := func(number int) {
        links = append(links, PaginationLink{
            Number: number,
            URL:    pageURL(number),
            Active: number == current,
        })
    }

    addEllipsis := func() {
        links = append(links, PaginationLink{
            Ellipsis: true,
        })
    }

    addRange := func(start, end int) {
        for number := start; number <= end; number++ {
            addPage(number)
        }
    }

    // Everything fits.
    if total <= limit {
        addRange(1, total)
        return links
    }

    // Current page is close to the beginning.
    if current <= limit-3 {
        addRange(1, limit-2)
        addEllipsis()
        addPage(total)

        return links
    }

    // Current page is close to the end.
    if current >= total-limit+4 {
        addPage(1)
        addEllipsis()
        addRange(total-limit+3, total)

        return links
    }

    // Current page is somewhere in the middle.
    radius := (limit - 5) / 2

    addPage(1)
    addEllipsis()

    addRange(current-radius, current+radius)

    addEllipsis()
    addPage(total)

    return links
}


func pageCount(total int) int {
    return max(1, (total + articlesPerPage - 1) / articlesPerPage)
}

func pageFilename(prefix string, page int) string {
    if page == 1 {
        return prefix + ".html"
    }

    return fmt.Sprintf("%s_%d.html", prefix, page)
}

func removeObsoletePages(
    directory string,
    prefix string,
    totalPages int,
) error {

    entries, err := os.ReadDir(directory)
    if err != nil {
        return err
    }

    pattern := regexp.MustCompile(
        "^" + regexp.QuoteMeta(prefix) + `_([0-9]+)\.html$`,
    )

    for _, entry := range entries {
        if entry.IsDir() {
            continue
        }

        matches := pattern.FindStringSubmatch(entry.Name())

        if matches == nil {
            continue
        }

        number, err := strconv.Atoi(matches[1])
        if err != nil {
            return err
        }

        if number > totalPages {
            filename := filepath.Join(directory, entry.Name())

            if err := os.Remove(filename); err != nil {
                return err
            }
        }
    }

    return nil
}

func parseIndexTemplate() (*template.Template, error) {

    funcs := template.FuncMap{
        "mod": func(a, b int) int {
            return a % b
        },
        "add": func(a, b int) int {
            return a + b
        },
        "excerpt": func(html template.HTML, n int) string {
            return excerpt(string(html), n)
        },
    }

    return template.New("base").
        Funcs(funcs).
        ParseFiles(
            "internal/templates/base.html",
            "internal/templates/users/index.html",
        )
}

func (g *Generator) buildPaginatedIndex(
    tmpl *template.Template,
    views []model.ArticleView,
    activeSubject string,
    directory string,
    prefix string,
) error {

    sort.Slice(views, func(i, j int) bool {
        return views[i].ID > views[j].ID
    })

    totalPages := pageCount(len(views))

    outputDir := filepath.Join(g.OutDir, directory)

    if err := os.MkdirAll(outputDir, 0755); err != nil {
        return err
    }

    pageURL := func(number int) string {
        if directory == "" {
            return "/" + pageFilename(prefix, number)
        }

        return "/" + directory + "/" +
            pageFilename(prefix, number)
    }

    for current := 1; current <= totalPages; current++ {

        start := (current - 1) * articlesPerPage
        end := min(start + articlesPerPage, len(views))

        page := IndexView{
            Articles:      views[start:end],
            Subjects:      g.Subjects,
            ActiveSubject: activeSubject,
            CurrentPage:   current,
            TotalPages:    totalPages,
        }

        if current > 1 {
            page.PrevURL = pageURL(current - 1)
        }

        if current < totalPages {
            page.NextURL = pageURL(current + 1)
        }

        page.Pages = paginationLinks(
            current, totalPages, 9, pageURL,
        )
        
        page.MediumPages = paginationLinks(
            current, totalPages, 7, pageURL,
        )
        
        page.CompactPages = paginationLinks(
            current, totalPages, 5, pageURL,
        )

        filename := filepath.Join(
            outputDir,
            pageFilename(prefix, current),
        )

        if err := writeFileAtomic(
            filename,
            func(f *os.File) error {
                return render.ExecuteTemplate(f, tmpl, "base", page)
            },
        ); err != nil {
            return err
        }
    }

    return removeObsoletePages(outputDir, prefix, totalPages)
}

func (g *Generator) Build() error {
	if err := os.RemoveAll(g.OutDir); err != nil {
		return err
	}

	if err := os.MkdirAll(filepath.Join(g.OutDir, "articles"), 0o755); err != nil {
		return err
	}

	if err := os.MkdirAll(filepath.Join(g.OutDir, "sub"), 0o755); err != nil {
		return err
	}

	data, err := os.ReadFile("internal/templates/404.html")
	if err != nil {
		return err
	}

	if err := os.WriteFile(filepath.Join(g.OutDir, "404.html"), data, 0o644); err != nil {
		return err
	}

	sort.Slice(g.Articles, func(i, j int) bool {
		return g.Articles[i].ID > g.Articles[j].ID
	})

	if err := g.buildIndex(); err != nil {
		return err
	}

	if err := g.buildSubjects(); err != nil {
		return err
	}

	return g.buildArticles()
}

func (g *Generator) LocalizedBuild(
    title string,
	subject_id int64,
    old_subject_id int64,
	is_deletion bool) error {

	//title_url := utils.Slugify(title)

	//if is_deletion {
	//    os.Remove("/dist/articles/" + title_url + ".html")
	//}

	subject_slug, err := g.SubjectRepo.GetSlugByID(subject_id)
	if err != nil {
		return err
	}

	sort.Slice(g.Articles, func(i, j int) bool {
		return g.Articles[i].ID > g.Articles[j].ID
	})

	if err := g.buildIndex(); err != nil {
		return err
	}

	if err := g.buildSubject(subject_id); err != nil {
		return err
	}

    if old_subject_id != subject_id {
        if err := g.buildSubject(old_subject_id); err != nil {
            return err
        }
    }

	if !is_deletion {

		titleURL, err := g.ArticleRepo.GetTitleURLByTitle(title)
		if err != nil {
			return err
		}

		return g.buildArticle(titleURL, subject_slug)
	}

	return nil

}

func (g *Generator) SubjectEventBuild() error {

	if err := g.buildIndex(); err != nil {
		return err
	}

	return nil

}

func (g *Generator) SubjectEditBuild(subject_id int64) error {

	if err := g.buildIndex(); err != nil {
		return err
	}

	if err := g.buildArticlesForSubject(subject_id); err != nil {
		return err
	}

	if err := g.buildSubjects(); err != nil {
		return err
	}

	return nil

}

func (g *Generator) buildArticlesForSubject(subject_id int64) error {
	tmpl, err := template.ParseFiles(
		"internal/templates/base_article.html",
		"internal/templates/users/article.html",
	)
	if err != nil {
		return err
	}

	views := g.BuildArticleViewsForSubject(subject_id)

	for _, view := range views {

		//var cur_URL string

		//if !view.IsPublic {

		//    b := make([]byte, 32)

		//    if _, err := rand.Read(b); err != nil {
		//        return err
		//    }

		//    cur_URL = hex.EncodeToString(b) + ".html"

		//} else {
		//    cur_URL = view.TitleURL + ".html"
		//}

		filename := filepath.Join(
			g.OutDir,
			"articles",
			view.TitleURL+".html",
		)

		if err := writeFileAtomic(filename, func(f *os.File) error {
			return render.ExecuteTemplate(f, tmpl, "base_article", view)
		}); err != nil {
			return err
		}
	}

	return nil
}

func (g *Generator) buildArticles() error {
	tmpl, err := template.ParseFiles(
		"internal/templates/base_article.html",
		"internal/templates/users/article.html",
	)
	if err != nil {
		return err
	}

	views := g.BuildArticleViews()

	for _, view := range views {

		//var cur_URL string

		//if !view.IsPublic {

		//    b := make([]byte, 32)

		//    if _, err := rand.Read(b); err != nil {
		//        return err
		//    }

		//    cur_URL = hex.EncodeToString(b) + ".html"

		//} else {
		//    cur_URL = view.TitleURL + ".html"
		//}

		filename := filepath.Join(
			g.OutDir,
			"articles",
			view.TitleURL+".html",
		)

		if err := writeFileAtomic(filename, func(f *os.File) error {
			return render.ExecuteTemplate(f, tmpl, "base_article", view)
		}); err != nil {
			return err
		}
	}

	return nil
}

func (g *Generator) buildArticle(title_url, slug_val string) error {
	tmpl, err := template.ParseFiles(
		"internal/templates/base_article.html",
		"internal/templates/users/article.html",
	)
	if err != nil {
		return err
	}

	article, err := g.ArticleRepo.GetByTitleURL(title_url)

	if err != nil {
		return err
	}

	view := model.ArticleView{
		ID:        article.ID,
		Title:     article.Title,
		TitleURL:  article.TitleURL,
		SubjectId: article.SubjectId,
		Slug:      slug_val,
		IsPublic:  article.IsPublic,
		HTML:      template.HTML(article.HTML),
		CreatedAt: article.CreatedAt,
	}

	//var cur_URL string

	//if !view.IsPublic {

	//    b := make([]byte, 32)

	//    if _, err := rand.Read(b); err != nil {
	//        return err
	//    }

	//    cur_URL = hex.EncodeToString(b) + ".html"

	//} else {
	//    cur_URL = view.TitleURL + ".html"
	//}

	filename := filepath.Join(
		g.OutDir,
		"articles",
		view.TitleURL+".html",
	)

	return writeFileAtomic(filename, func(f *os.File) error {
		return render.ExecuteTemplate(f, tmpl, "base_article", view)
	})
}

func (g *Generator) buildIndex() error {

    tmpl, err := parseIndexTemplate()
    if err != nil {
        return err
    }

    views := g.BuildArticleViews()

    return g.buildPaginatedIndex(
        tmpl,
        views,
        "",
        "",
        "index",
    )
}

func (g *Generator) BuildAuthor() error {
	tmpl, err := template.New("base").
		ParseFiles(
			"internal/templates/base.html",
			"internal/templates/admin/author.html",
		)
	if err != nil {
		return err
	}

	filename := filepath.Join(g.OutDir, "author.html")

	data := struct {
		Content template.HTML
	}{
		Content: g.AuthorContent,
	}

	return writeFileAtomic(filename, func(f *os.File) error {
		return render.ExecuteTemplate(f, tmpl, "base", data)
	})

}


func (g *Generator) buildSubjects() error {

    tmpl, err := parseIndexTemplate()
    if err != nil {
        return err
    }

    views := g.BuildArticleViews()

    grouped := make(map[int64][]model.ArticleView)

    for _, v := range views {
        grouped[v.SubjectId] = append(
            grouped[v.SubjectId],
            v,
        )
    }

    for _, subject := range g.Subjects {

        filtered := grouped[subject.Id]

        if err := g.buildPaginatedIndex(
            tmpl,
            filtered,
            subject.Title,
            "sub",
            subject.Slug,
        ); err != nil {
            return err
        }
    }

    return nil
}



func (g *Generator) buildSubject(subject_id int64) error {

    tmpl, err := parseIndexTemplate()
    if err != nil {
        return err
    }

    subject, err := g.SubjectRepo.GetByID(subject_id)
    if err != nil {
        return err
    }

    views := g.BuildArticleViewsForSubject(subject_id)

    return g.buildPaginatedIndex(
        tmpl,
        views,
        subject.Title,
        "sub",
        subject.Slug,
    )
}

func (g *Generator) BuildSitemap() error {
	type URL struct {
		Loc     string `xml:"loc"`
		LastMod string `xml:"lastmod,omitempty"`
	}

	type URLSet struct {
		XMLName xml.Name `xml:"urlset"`
		Xmlns   string   `xml:"xmlns,attr"`
		URLs    []URL    `xml:"url"`
	}

	base := "https://julienlargetpiet.tech"

	urls := []URL{
		{
			Loc:     base + "/",
			LastMod: time.Now().Format("2006-01-02"),
		},
	}

	for _, a := range g.Articles {

		// Exclude private articles from the sitemap.
		if !a.IsPublic {
			continue
		}

		urls = append(urls, URL{
			Loc:     fmt.Sprintf("%s/articles/%s.html", base, a.TitleURL),
			LastMod: a.CreatedAt.Format("2006-01-02"),
		})
	}

    subjectCounts := make(map[int64]int)
    
    for _, a := range g.Articles {
        subjectCounts[a.SubjectId]++
    }

    for _, s := range g.Subjects {
    
        totalPages := pageCount(subjectCounts[s.Id])
    
        for number := 1; number <= totalPages; number++ {
    
            urls = append(urls, URL{
                Loc: base + "/sub/" +
                    pageFilename(s.Slug, number),
                LastMod: time.Now().Format("2006-01-02"),
            })
        }
    }
    
    for number := 2; number <= pageCount(len(g.Articles)); number++ {
    
        urls = append(urls, URL{
            Loc: base + "/" + pageFilename("index", number),
            LastMod: time.Now().Format("2006-01-02"),
        })
    }


	urls = append(urls, URL{
		Loc:     fmt.Sprintf("%s/author.html", base),
		LastMod: time.Now().Format("2006-01-02"),
	})

	sitemap := URLSet{
		Xmlns: "http://www.sitemaps.org/schemas/sitemap/0.9",
		URLs:  urls,
	}

	data, err := xml.MarshalIndent(sitemap, "", "  ")
	if err != nil {
		return err
	}

	data = append([]byte(xml.Header), data...)

	filename := filepath.Join(g.OutDir, "sitemap.xml")

	return writeFileAtomic(filename, func(f *os.File) error {
		_, err := f.Write(data)
		return err
	})

}

func (g *Generator) BuildRSS() error {
	type Item struct {
		Title       string `xml:"title"`
		Link        string `xml:"link"`
		GUID        string `xml:"guid"`
		PubDate     string `xml:"pubDate"`
		Description string `xml:"description"`
	}

	type Channel struct {
		Title         string `xml:"title"`
		Link          string `xml:"link"`
		Description   string `xml:"description"`
		LastBuildDate string `xml:"lastBuildDate"`
		Items         []Item `xml:"item"`
	}

	type RSS struct {
		XMLName xml.Name `xml:"rss"`
		Version string   `xml:"version,attr"`
		Channel Channel  `xml:"channel"`
	}

	const base = "https://julienlargetpiet.tech"

	items := make([]Item, 0, len(g.Articles))

	for _, a := range g.Articles {

		var link string

		if !a.IsPublic {
			link = fmt.Sprintf("%s/assets/common_files/support.html", base)
		} else {
			link = fmt.Sprintf("%s/articles/%s.html", base, a.TitleURL)
		}

		items = append(items, Item{
			Title:       a.Title,
			Link:        link,
			GUID:        link,
			PubDate:     a.CreatedAt.Format(time.RFC1123Z),
			Description: "New article published",
		})
	}

	rss := RSS{
		Version: "2.0",
		Channel: Channel{
			Title:         "Julien Larget-Piet Updates",
			Link:          base,
			Description:   "Article publication notifications.",
			LastBuildDate: time.Now().Format(time.RFC1123Z),
			Items:         items,
		},
	}

	data, err := xml.MarshalIndent(rss, "", "  ")
	if err != nil {
		return err
	}

	data = append([]byte(xml.Header), data...)

	filename := filepath.Join(g.OutDir, "rss.xml")
	return writeFileAtomic(filename, func(f *os.File) error {
		_, err := f.Write(data)
		return err
	})
}

func (g *Generator) BuildLLMS() error {
	const base = "https://julienlargetpiet.tech"
	const marker = "## Articles"

	filename := "assets/llms.txt"

	raw, err := os.ReadFile(filename)
	if err != nil {
		return err
	}

	head := string(raw)
	if i := strings.Index(head, marker); i >= 0 {
		head = head[:i]
	}

	var b strings.Builder
	b.WriteString(head)
	b.WriteString(marker + "\n\n")

	for _, a := range g.Articles {

		var link string

		if !a.IsPublic {
			link = fmt.Sprintf("%s/assets/common_files/support.html", base)
		} else {
			link = fmt.Sprintf("%s/articles/%s.html", base, a.TitleURL)
		}

		fmt.Fprintf(&b, "- [%s](%s)", a.Title, link)
		b.WriteByte('\n')
	}

	data := []byte(b.String())

	return writeFileAtomic("dist/llms.txt", func(f *os.File) error {
		_, err := f.Write(data)
		return err
	})

}


