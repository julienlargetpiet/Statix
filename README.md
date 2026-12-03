<h2 align="center">“Express your ideas without friction.”</h2>


<p align="center">
  <img src="assets/logo/logo.png" alt="Statix Logo" width="220">
</p>

**[Quickstart](#quickstart)** — Deploy Statix in seconds

**[CLI](#cli)** — Command Line Interface

**[Example](https://julienlargetpiet.tech)** — Running Statix Blog Example

## Presentation

<details>
  <summary><b>Blog</b> — screenshots (Dark Theme / Default)</summary>
  <br/>

  <p align="center">
    <img src="presentation_pics/blog/cap0.webp" width="260" />
    <img src="presentation_pics/blog/cap1.webp" width="260" />
    <img src="presentation_pics/blog/cap2.webp" width="260" />
  </p>
  <p align="center">
    <img src="presentation_pics/blog/cap3.webp" width="260" />
    <img src="presentation_pics/blog/cap4.webp" width="260" />
    <img src="presentation_pics/blog/cap5.webp" width="260" />
  </p>
  <p align="center">
    <img src="presentation_pics/blog/cap6.webp" width="260" />
    <img src="presentation_pics/blog/cap7.webp" width="260" />
    <img src="presentation_pics/blog/cap8.webp" width="260" />
  </p>
  <p align="center">
    <img src="presentation_pics/blog/cap9.webp" width="260" />
  </p>
</details>

<details>
  <summary><b>Some Default Themes & Selection</b> — screenshots</summary>
  <br/>

  <p align="center">
    <img src="presentation_pics/themes/theme0.webp" width="260" />
    <img src="presentation_pics/themes/theme1.webp" width="260" />
  </p>
  <p align="center">
    <img src="presentation_pics/themes/theme2.webp" width="260" />
    <img src="presentation_pics/themes/theme3.webp" width="260" />
  </p>
</details>

<details>
  <summary><b>Shiny</b> — screenshots</summary>
  <br/>

  <p align="center">
    <img src="presentation_pics/shiny/caps0.webp" width="260" />
    <img src="presentation_pics/shiny/caps1.webp" width="260" />
  </p>
  <p align="center">
    <img src="presentation_pics/shiny/caps3.webp" width="260" />
    <img src="presentation_pics/shiny/caps4.webp" width="260" />
  </p>
</details>

# Quickstart

```

> git clone https://github.com/julienlargetpiet/Statix

> cd Statix

> bash quickstart.sh

```

Statix should now be accessible at:

```

    https://example.com
    https://example.com/admin

```

# CLI

You can write your article in Markdown in your favorite text editor and directly push articles via a command, such as (Neovim):

```

vim.api.nvim_create_user_command("Publish", function()
  vim.cmd("write")

  local file = vim.api.nvim_buf_get_name(0)

  vim.cmd("!" .. "stx publish --file " .. file)
end, {})

```

The command above is jst a wrapper arround the `publish` command of Statix.

Its whole CLI is:

```

stx - Statix Publishing CLI

Commands:
  set-credentials --url URL --password TOKEN --server_username SERVERUSERNAME --internal_location BLOGPATHONSERVER
  publish --file FILE -m MESSAGE NAME
  nickname create --title TITLE --subject_id ID --is_public true|false NAME
  nickname import ARTICLE_ID NAME
  nickname import-content [--markdown] ARTICLE_ID NAME
  nickname edit [--title TITLE] [--subject_id ID] [--is_public true|false] NAME
  nickname remove [--sync] [-m MESSAGE] NAME
  nickname list
  nickname rename OLD_NAME NEW_NAME
  file upload -m MESSAGE FILE...
  file delete [-m MESSAGE] FILE
  file list
  articles
  subjects
  subject add NAME
  subject delete NAME
  subject rename OLD_NAME NEW_NAME
  dumpdb
  rsync [-m MESSAGE] FOLDER
  build
  completion [bash|zsh]

```

## Public VS Private

You can create private articles whose cards will still appear on the homepage. However, these cards will be locked, and clicking on them will redirect visitors to your custom support page at `/assets/common_files/support.html`.

Private articles are assigned randomized URLs.

When a private article becomes public, its URL is changed to the standard slugified version. Conversely, when a public article becomes private, its URL is randomized to prevent access through its previous public URL.

## A structural hint

I strongly encourage you to maintain a directory called `my_articles` for example containing all the sub-directories of each-one of your articles.

```

├── unsolved-problem
│   ├── .statix_articles.json
│   └── unsolved-problem.md
├── validating-json-syntax-a-conceptual-approach
│   ├── .statix_articles.json
│   └── validating-json-syntax-a-conceptual-approach.md
├── why-parsers
│   ├── PARSER.md
│   └── .statix_articles.json
└── wifi_story
    ├── .statix_articles.json
    └── wifi_story.md

```

I also strongly encourage you to name those sub-directories with the name of the title of their related article.

But if the latter are too long, you can still use this `find` command to get the sub-directory containing the article you are looking for.

Example:

```

find articles_imported -maxdepth 2 -type f -name ".statix_articles.json" -exec grep "$TITLE" -- {} +

```

Output:

```

articles_imported/ShinyNGINX2/.statix_articles.json:    "title": "Where R Data Pipelines Pay Their Cost: data.table, dplyr, fread, readr, and vroom",

```

## Note on `code blocks`

Of course yo can write normal code blocks with \`\`\` ... \`\`\` synthax.

But if you need to compare code -> have different code tabs on one code block, you can do it via this synthax:

```

<div class="code-tabs">
  <div class="code-tabs-header">
    <button class="code-tab active" data-tab="rust">Rust</button>
    <button class="code-tab" data-tab="cpp">C++</button>
  </div>

  <div class="code-tab-panel active" data-panel="rust">

\`\`\`rust
fn main() {
    println!("Hello");
}
\`\`\`

  </div>

  <div class="code-tab-panel" data-panel="cpp">

\`\`\`cpp
#include &lt;iostream&gt;

int main() {
    std::cout &lt;&lt; "Hello\n";
}
\`\`\`

  </div>
</div>

```

Or just put whatever you want inside:

```

<div class="code-tabs">
  <div class="code-tabs-header">
    <button class="code-tab active" data-tab="dpT1C">readr::read_tsv()</button>
    <button class="code-tab" data-tab="dpT2C">vroom::vroom()</button>
    <button class="code-tab" data-tab="dpT3C">fread()</button>
  </div>
  <div class="code-tab-panel active" data-panel="dpT1C">
<div class="matrix-loader" aria-hidden="true"></div>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_readr_plots/system_selection.png" alt="90.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_readr_plots/user_selection.png" alt="91.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_readr_plots/elapsed_selection.png" alt="92.png"></p>
  </div>
  <div class="code-tab-panel" data-panel="dpT2C">
<div class="matrix-loader" aria-hidden="true"></div>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_vroom_plots/system_selection.png" alt="93.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_vroom_plots/user_selection.png" alt="94.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_vroom_plots/elapsed_selection.png" alt="95.png"></p>
  </div>
  <div class="code-tab-panel" data-panel="dpT3C">
<div class="matrix-loader" aria-hidden="true"></div>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_fread_plots/system_selection.png" alt="96.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_fread_plots/user_selection.png" alt="97.png"></p>
<p><img src="/assets/common_files/shiny_bench2/plots/dplyr_fread_plots/elapsed_selection.png" alt="98.png"></p>
  </div>
</div>

```

Here is an example:

[https://julienlargetpiet.tech/articles/where-r-data-pipelines-pay-their-cost-data-table-dplyr-fread-readr-and-vroom.html#execution-time-3](https://julienlargetpiet.tech/articles/where-r-data-pipelines-pay-their-cost-data-table-dplyr-fread-readr-and-vroom.html#execution-time-3)

You can also limit the height for normal code-block expanding it to HTML and adding the `code-block-limited` class, example:

```

<div class="code-block">
  <pre>
  <button class="copy-btn">Copy</button>
  <code class="language-bash">

...

  </code>
  </pre>
</div>

```

Here is an example:

[https://julienlargetpiet.tech/articles/i-just-wanted-wi-fi-to-work-on-linux.html#analyzing-the-connection-quality](https://julienlargetpiet.tech/articles/i-just-wanted-wi-fi-to-work-on-linux.html#analyzing-the-connection-quality)

## Matrix tabs

This is a step further than `code-tabs`. 

This is for when you have `n` variants and want to compare the relationships between them.

A good usage is with variables plots like so:

```

<div class="matrix-tabs" data-matrix-tabs>

  <div class="matrix-tabs-header">
  <div class="matrix-tabs-scroll">
    <div class="matrix-tabs-grid" style="--matrix-cols: 6; --matrix-row-header-width: 12em;">
      <div class="matrix-tabs-corner"></div>
      <div class="matrix-tab-col">readr::read_tsv() + dplyr</div>
      <div class="matrix-tab-col">vroom::vroom() + dplyr</div>
      <div class="matrix-tab-col">fread() + dplyr</div>
      <div class="matrix-tab-col">readr::read_tsv() + data.table</div>
      <div class="matrix-tab-col">vroom::vroom() + data.table</div>
      <div class="matrix-tab-col">fread() + data.table</div>
      <div class="matrix-tab-row">readr::read_tsv() + dplyr</div>
      <button class="matrix-cell active" data-row="dplyr_readr" data-col="dplyr_readr">readr::read_tsv() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_readr" data-col="dplyr_vroom">readr::read_tsv() + dplyr × vroom::vroom() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_readr" data-col="dplyr_fread">readr::read_tsv() + dplyr × fread() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_readr" data-col="datatable_readr">readr::read_tsv() + dplyr × readr::read_tsv() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_readr" data-col="datatable_vroom">readr::read_tsv() + dplyr × vroom::vroom() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_readr" data-col="datatable_fread">readr::read_tsv() + dplyr × fread() + data.table</button>
      <div class="matrix-tab-row">vroom::vroom() + dplyr</div>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="dplyr_vroom" data-col="dplyr_readr">×</button>
      <button class="matrix-cell" data-row="dplyr_vroom" data-col="dplyr_vroom">vroom::vroom() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_vroom" data-col="dplyr_fread">vroom::vroom() + dplyr × fread() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_vroom" data-col="datatable_readr">vroom::vroom() + dplyr × readr::read_tsv() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_vroom" data-col="datatable_vroom">vroom::vroom() + dplyr × vroom::vroom() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_vroom" data-col="datatable_fread">vroom::vroom() + dplyr × fread() + data.table</button>
      <div class="matrix-tab-row">fread() + dplyr</div>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="dplyr_fread" data-col="dplyr_readr">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="dplyr_fread" data-col="dplyr_vroom">×</button>
      <button class="matrix-cell" data-row="dplyr_fread" data-col="dplyr_fread">fread() + dplyr</button>
      <button class="matrix-cell" data-row="dplyr_fread" data-col="datatable_readr">fread() + dplyr × readr::read_tsv() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_fread" data-col="datatable_vroom">fread() + dplyr × vroom::vroom() + data.table</button>
      <button class="matrix-cell" data-row="dplyr_fread" data-col="datatable_fread">fread() + dplyr × fread() + data.table</button>
      <div class="matrix-tab-row">readr::read_tsv() + data.table</div>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_readr" data-col="dplyr_readr">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_readr" data-col="dplyr_vroom">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_readr" data-col="dplyr_fread">×</button>
      <button class="matrix-cell" data-row="datatable_readr" data-col="datatable_readr">readr::read_tsv() + data.table</button>
      <button class="matrix-cell" data-row="datatable_readr" data-col="datatable_vroom">readr::read_tsv() + data.table × vroom::vroom() + data.table</button>
      <button class="matrix-cell" data-row="datatable_readr" data-col="datatable_fread">readr::read_tsv() + data.table × fread() + data.table</button>
      <div class="matrix-tab-row">vroom::vroom() + data.table</div>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_vroom" data-col="dplyr_readr">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_vroom" data-col="dplyr_vroom">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_vroom" data-col="dplyr_fread">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_vroom" data-col="datatable_readr">×</button>
      <button class="matrix-cell" data-row="datatable_vroom" data-col="datatable_vroom">vroom::vroom() + data.table</button>
      <button class="matrix-cell" data-row="datatable_vroom" data-col="datatable_fread">vroom::vroom() + data.table × fread() + data.table</button>
      <div class="matrix-tab-row">fread() + data.table</div>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_fread" data-col="dplyr_readr">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_fread" data-col="dplyr_vroom">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_fread" data-col="dplyr_fread">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_fread" data-col="datatable_readr">×</button>
      <button class="matrix-cell matrix-cell-disabled" disabled data-row="datatable_fread" data-col="datatable_vroom">×</button>
      <button class="matrix-cell" data-row="datatable_fread" data-col="datatable_fread">fread() + data.table</button>
    </div>
  </div>
  </div>

  <div class="matrix-tab-panel active" data-row="dplyr_readr" data-col="dplyr_readr">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/dplyr_readr_plots/user_metric.png" alt="user - readr::read_tsv() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_readr" data-col="dplyr_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_vroom_vs_dplyr_readr_user.png" alt="user - readr::read_tsv() + dplyr vs vroom::vroom() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_readr" data-col="dplyr_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_readr_vs_dplyr_fread_user.png" alt="user - readr::read_tsv() + dplyr vs fread() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_readr" data-col="datatable_readr">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_readr_vs_datatable_readr_user.png" alt="user - readr::read_tsv() + dplyr vs readr::read_tsv() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_readr" data-col="datatable_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_readr_vs_datatable_vroom_user.png" alt="user - readr::read_tsv() + dplyr vs vroom::vroom() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_readr" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_readr_vs_datatable_fread_user.png" alt="user - readr::read_tsv() + dplyr vs fread() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_vroom" data-col="dplyr_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/dplyr_vroom_plots/user_metric.png" alt="user - vroom::vroom() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_vroom" data-col="dplyr_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_vroom_vs_dplyr_fread_user.png" alt="user - vroom::vroom() + dplyr vs fread() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_vroom" data-col="datatable_readr">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_vroom_vs_datatable_readr_user.png" alt="user - vroom::vroom() + dplyr vs readr::read_tsv() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_vroom" data-col="datatable_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_vroom_vs_datatable_vroom_user.png" alt="user - vroom::vroom() + dplyr vs vroom::vroom() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_vroom" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_vroom_vs_datatable_fread_user.png" alt="user - vroom::vroom() + dplyr vs fread() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_fread" data-col="dplyr_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/dplyr_fread_plots/user_metric.png" alt="user - fread() + dplyr">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_fread" data-col="datatable_readr">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_fread_vs_datatable_readr_user.png" alt="user - fread() + dplyr vs readr::read_tsv() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_fread" data-col="datatable_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_fread_vs_datatable_vroom_user.png" alt="user - fread() + dplyr vs vroom::vroom() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="dplyr_fread" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/dplyr_fread_vs_datatable_fread_user.png" alt="user - fread() + dplyr vs fread() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_readr" data-col="datatable_readr">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/datatable_readr_plots/user_metric.png" alt="user - readr::read_tsv() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_readr" data-col="datatable_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/datatable_vroom_vs_datatable_readr_user.png" alt="user - readr::read_tsv() + data.table vs vroom::vroom() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_readr" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/datatable_readr_vs_datatable_fread_user.png" alt="user - readr::read_tsv() + data.table vs fread() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_vroom" data-col="datatable_vroom">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/datatable_vroom_plots/user_metric.png" alt="user - vroom::vroom() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_vroom" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/final_plots/speed/datatable_vroom_vs_datatable_fread_user.png" alt="user - vroom::vroom() + data.table vs fread() + data.table">
  </div>

  <div class="matrix-tab-panel" data-row="datatable_fread" data-col="datatable_fread">
    <div class="matrix-loader" aria-hidden="true"></div>
    <img class="matrix-img" src="/assets/common_files/shiny_bench2/plots/datatable_fread_plots/user_metric.png" alt="user - fread() + data.table">
  </div>

</div>

```

Here is an example:

[https://julienlargetpiet.tech/articles/where-r-data-pipelines-pay-their-cost-data-table-dplyr-fread-readr-and-vroom.html#speedelapsed](https://julienlargetpiet.tech/articles/where-r-data-pipelines-pay-their-cost-data-table-dplyr-fread-readr-and-vroom.html#speedelapsed)

## Math with KaTeX

You can write LaTeX like this:

```

$$
\begin{aligned}
\frac{\sum\_{i=1}^{n} \left(x\_i - \bar{x}\right)^2}{n}
\end{aligned}
$$

```

escaping the underscores, and in one block so it renders perfectly with the KaTeX engine:

![assets/common_files/example_katex.jpg](assets/common_files/example_katex.jpg)

## Loading images

You can use the `img-loading` class on a wrapper `<div>...</div>` around an image to display a loading spinner until the image has finished loading, like so:

```

<div class="img-loading">
    <img
        src="../../assets/common_files/thumbnails/ShinyNGINX2.png"
        alt="../../assets/common_files/thumbnails/ShinyNGINX2.png"
        onload="this.parentElement.classList.add('loaded')"
    >
</div>

```

## Tip button

If you've set up a tipping platform, here's a widget you can use to link to your tipping platform:

```

<a href="YOUR_URL"
   class="support-button"
   target="_blank"
   rel="noopener noreferrer">
  ♥ Support
</a>

```

Modify `internal/templates/users/index.html` to include it.

Here's an example:

[https://julienlargetpiet.tech](https://julienlargetpiet.tech)

## Title and article's description

You can modify the descriptions in `internal/templates/base.html` and `internal/templates/base_article.html`.

And the main title in `internal/templates/users/index.html`.

# What Statix Is

- Deterministic static publishing engine  
- Production-first deployment model  
- Infrastructure-aware analytics system  
- Self-hosted and transparent  

# What Statix Is Not

- A dynamic CMS  
- A SaaS blogging platform  
- A JavaScript-based tracking system  
- A marketing analytics suite  


# Philosophy

Statix is built around a simple idea:

> Publishing should be deterministic, atomic, and observable.

Modern blog platforms often mix:
- runtime rendering
- partial deployments
- third-party tracking
- opaque analytics pipelines

Statix deliberately avoids that.

## Deterministic Builds

Every build produces a fully isolated, immutable output.

A build either succeeds and is promoted, or it does not exist.

Production never sees intermediate artifacts.

---

## Clear Separation of Concerns

Statix separates responsibilities cleanly:

- **Go admin backend** -> content orchestration & build control
- **NGINX** -> static file serving
- **MySQL/MariaDB** -> structured content storage
- **R Shiny module (optional)** -> infrastructure-level analytics

Each component has a single responsibility.

---

# Analytics

The optional analytics module is:

- Log-based
- Server-side
- JS-free

Instead of tracking users, Statix analyzes:

- Request behavior
- ASN infrastructure
- Bot patterns
- Median read-time estimation (log-derived)

Analytics are derived from server logs, not client-side surveillance.

Statix does not treat all traffic equally.

It can distinguish:

- Residential ISP traffic
- Cloud / hosting providers
- Data center infrastructure
- Suspicious behavioral patterns

This allows infrastructure-level filtering and realistic engagement analysis.

# Personalization 

Statix allows visual customization.

Themes and Fonts are prebuilt, curated, and fully versioned.  
Switching a theme is an atomic state transition, not a file mutation ( underneath it is done via sylinks ) 

# Architecture Overview

## Publishing Pipeline

```
Editor / Admin
        |
        V
Go Admin Backend (127.0.0.1:8080)
        |
        V
Atomic Build Engine
        |
        V
Isolated Immutable Output (dist/)
        |
        V
Promotion to Production
        |
        V
NGINX Static Serving
        |
        V
End Users
```


## Analytics Pipeline (Optional Module)

```
NGINX access.log
        |
        V
R Shiny Log Analyzer
        |
        V
GeoLite2 (ASN + City)
        |
        V
Infrastructure Classification
        |
        V
Behavioral Heuristics
        |
        V
Engagement Metrics (Median Read Time)
        |
        V
Interactive Dashboard
```

## Troubleshooting

### `shinymanager`

Assure that:

```

> packageVersion("shinymanager", lib="/var/www/Rlibs")
[1] ‘1.2.0’

```

or later

### Maintenance

The Go toolchain refers to the collection of tools required to compile, analyze, test and build Go applications, including the compiler, assembler, linker and standard library.

Check the currently installed Go version:

```bash
GOTOOLCHAIN=local go version
```

(`GOTOOLCHAIN=local` is an ephemeral environment variable assignment when written immediately before a command)

Check the Go installation directory:

```bash
GOTOOLCHAIN=local go env GOROOT
```

If Go was manually installed in `/usr/local/go`, make sure its executable directory is included in the shell's `PATH`:

```bash
export PATH=/usr/local/go/bin:$PATH
```

To make this configuration persistent, if not already configured:

```bash
echo 'export PATH=/usr/local/go/bin:$PATH' >> ~/.bashrc
```

Download the desired Go release from the official website:

https://go.dev/dl/

Define the desired version and target architecture:

```bash
GO_VERSION="<version>"
GO_ARCH="amd64"
```

Download the corresponding archive:

```bash
cd /tmp

wget "https://go.dev/dl/go${GO_VERSION}.linux-${GO_ARCH}.tar.gz"
```

Verify the downloaded archive against the official SHA-256 checksum:

```bash
GO_SHA256="<official-sha256-checksum>"

echo "${GO_SHA256}  go${GO_VERSION}.linux-${GO_ARCH}.tar.gz" | sha256sum -c
```

Only proceed if the checksum verification succeeds.

Keep the previous Go installation as a temporary backup, ensuring that the backup destination does not already exist:

```bash
mv /usr/local/go /usr/local/go.old
```

Extract the new Go installation:

```bash
tar -C /usr/local -xzf "go${GO_VERSION}.linux-${GO_ARCH}.tar.gz"
```

Never extract a new Go release over an existing Go installation, as this may leave obsolete files in the installation directory.

Verify the newly installed toolchain:

```bash
GOTOOLCHAIN=local go version
```

The `GOTOOLCHAIN=local` environment variable forces Go to use the toolchain bundled with the invoked Go installation, preventing automatic toolchain switching or downloading.

Once the new installation and application have been successfully tested, the previous installation and downloaded archive can be removed:

```bash
rm -rf /usr/local/go.old
rm "/tmp/go${GO_VERSION}.linux-${GO_ARCH}.tar.gz"
```

### Updating the Project's Go Version

The `go` directive in `go.mod` specifies the minimum Go version required by the module. It does not necessarily correspond to the Go compiler installed on the system.

From the project's root directory, update the Go requirement to the desired version:

```bash
GOTOOLCHAIN=local go get "go@${GO_VERSION}"
```

Alternatively, retrieve the locally installed Go version automatically:

```bash
GO_VERSION=$(GOTOOLCHAIN=local go env GOVERSION)
GO_VERSION="${GO_VERSION#go}"

GOTOOLCHAIN=local go get "go@${GO_VERSION}"
```

This automatically updates the corresponding directive in `go.mod` to match the selected version.

The `GOTOOLCHAIN=local` environment variable prevents Go from automatically downloading and selecting another toolchain.

### Checking Dependencies

List all modules currently selected in the project's dependency graph:

```bash
go list -m all
```

Check for available dependency updates:

```bash
go list -m -u all
```

To display only modules for which an update is available:

```bash
go list -m -u -f '{{if .Update}}{{.Path}} {{.Version}} -> {{.Update.Version}}{{end}}' all
```

### Updating Dependencies

From the project's root directory:

```bash
GOTOOLCHAIN=local go get -u -t ./...
```

The arguments have the following purposes:

- `-u`: updates dependencies to newer minor or patch releases within their existing major module paths.
- `-t`: includes dependencies required by tests.
- `./...`: targets all packages within the current project.
- `GOTOOLCHAIN=local`: prevents automatic switching to another Go toolchain.

To update a specific module to its latest available version:

```bash
go get <module-path>@latest
```

To install a specific module version:

```bash
go get <module-path>@<version>
```

To restrict dependency updates to patch releases:

```bash
GOTOOLCHAIN=local go get -u=patch -t ./...
```

Go does not automatically migrate dependencies to a different major module path.

For example, migrating from:

```text
github.com/JohannesKaufmann/html-to-markdown
```

to:

```text
github.com/JohannesKaufmann/html-to-markdown/v2
```

may require manually updating import statements and adapting the source code to breaking API changes.

If a dependency requires a newer Go toolchain than the locally installed version, the update may fail. In that case, select a compatible dependency version or explicitly upgrade the Go toolchain.

### Cleaning Module Dependencies

After updating dependencies, run:

```bash
GOTOOLCHAIN=local go mod tidy
```

This command:

- Adds missing module requirements.
- Removes unnecessary module requirements.
- Updates direct and indirect dependency declarations.
- Updates the module checksums stored in `go.sum`.

The project's dependency configuration is maintained in two files:

- `go.mod`: module requirements and minimum Go version.
- `go.sum`: cryptographic checksums used to authenticate module content.

Both files should be committed to the Git repository.

### Verifying the Project

After updating the Go toolchain and dependencies, perform the following checks:

```bash
GOTOOLCHAIN=local go mod verify
GOTOOLCHAIN=local go vet ./...
GOTOOLCHAIN=local go test ./...
GOTOOLCHAIN=local go build ./...
```

Each command serves a different purpose:

| Command | Description |
|---|---|
| `go mod verify` | Verifies the integrity of downloaded modules |
| `go vet ./...` | Performs static analysis of the source code |
| `go test ./...` | Compiles and executes the project's tests |
| `go build ./...` | Checks whether the project packages compile successfully |

These commands do not automatically rewrite Go source files. However, project-specific tests may modify files if explicitly programmed to do so.

The first execution after a Go toolchain upgrade may take significantly longer because Go must rebuild its compilation cache.

For more verbose output:

```bash
go vet -x ./...
go test -v ./...
go build -v ./...
```

Inspect the changes made to the dependency configuration:

```bash
git diff -- go.mod go.sum
```

Verify that no tracked Go source files have been modified:

```bash
git diff HEAD -- '*.go'
```

### Build & Compiling

Now, build and compile the app:

```

go build -buildvcs=false -o go_blog_admin ./cmd/admin

```

## Maintenance for `RShinyApp`

### R Package Library

When deployed as a systemd service, the application uses a dedicated R package library:

```text
/var/www/Rlibs
```

This library is configured through the following environment variable in the systemd service:

```ini
Environment=R_LIBS_USER=/var/www/Rlibs
```

R searches for packages according to the order returned by:

```r
.libPaths()
```

The application-specific library takes precedence over the system-wide R library. If a package is unavailable in the former, R may load it from another library in its search path.

Note that R loads the first matching package, not necessarily the most recent version available across all libraries.

### Updating Dependencies

Before updating packages in production, stop the application's systemd service.

Start a fresh R session using the same library configuration as the application:

```bash
R_LIBS_USER=/var/www/Rlibs /usr/local/bin/R --vanilla
```

Check for outdated packages:

```r
old.packages(
    lib.loc = "/var/www/Rlibs",
    repos = "https://cloud.r-project.org"
)
```

Update all outdated packages installed in the application library:

```r
update.packages(
    lib.loc = "/var/www/Rlibs",
    repos = "https://cloud.r-project.org",
    ask = FALSE,
    Ncpus = 1
)
```

The `Ncpus` argument controls the number of packages installed in parallel. Setting it to `1` performs sequential installations.

### Installing All Project Dependencies

The following command installs the project's packages into the dedicated library:

```r
pkgs <- c(
    "Rcpp",
    "s2",
    "sf",
    "leaflet",
    "shiny",
    "plotly",
    "data.table",
    "lubridate",
    "bslib",
    "shinymanager",
    "shinycssloaders",
    "DT",
    "shinyjs",
    "dplyr",
    "ggplot2",
    "bsicons"
)

install.packages(
    pkgs,
    lib = "/var/www/Rlibs",
    repos = "https://cloud.r-project.org",
    Ncpus = 1
)
```

This installs the latest available versions compatible with the installed R version and the system environment.

Required dependencies are also resolved automatically, although dependencies already installed in other accessible libraries may be reused.

### Checking Package Versions

To display the installed version of each project package:

```r
sapply(pkgs, function(pkg) {
    as.character(
        packageVersion(pkg, lib.loc = "/var/www/Rlibs")
    )
})
```

To inspect both the versions and the installation paths resolved by the current R session:

```r
data.frame(
    package = pkgs,
    version = sapply(pkgs, function(pkg) {
        as.character(packageVersion(pkg))
    }),
    path = sapply(pkgs, find.package),
    row.names = NULL
)
```

This is particularly useful when multiple versions of the same package coexist across different R libraries.

### Troubleshooting Package Installation

During bulk package updates, some installations may fail with the following warning:

```text
installation of package 'package_name' had non-zero exit status
```

This warning does not identify the underlying error. The actual cause can usually be found earlier in the installation output.

Common causes include:

- Dependency version incompatibilities.
- Missing system development libraries.
- Insufficient memory or disk space.
- Previously loaded package namespaces.
- Inconsistent package versions across multiple R libraries.
- Compilation errors.

If a bulk installation fails, start a fresh R session with the appropriate library configuration and attempt to install the failed packages individually.

For example:

```r
install.packages(
    "vctrs",
    lib = "/var/www/Rlibs",
    repos = "https://cloud.r-project.org"
)
```

Then retry the packages depending on it.


<p align="center">
  <a href="https://star-history.com/#julienlargetpiet/statix&Date">
    <img src="https://api.star-history.com/svg?repos=julienlargetpiet/statix&type=Date" />
  </a>
</p>


