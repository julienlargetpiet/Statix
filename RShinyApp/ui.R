ui_app <- tags$html(
    lang = "en",

    tags$head(
        tags$meta(charset = "UTF-8"),
        tags$meta(
            name = "viewport",
            content = "width=device-width, initial-scale=1"
        ),

        tags$link(
            rel = "stylesheet",
            href = "css/theme.css"
        ),

        tags$link(
            rel = "stylesheet",
            href = "css/style.css"
        ),

        tags$script(src = "js/app.js"),

        tags$script(
            HTML("
                document.addEventListener('shiny:connected', function() {
                    Shiny.setInputValue(
                        'client_tz',
                        Intl.DateTimeFormat().resolvedOptions().timeZone,
                        { priority: 'event' }
                    );
                });
            ")
        )
    ),

    tags$body(
        tags$main(
            class = "analytics-app",

            # ============================
            # TOPBAR
            # ============================

            tags$header(
                class = "analytics-topbar",

                tags$div(
                    class = "analytics-brand",
                    "NGINX / ANALYTICS"
                ),

                tags$button(
                    id = "theme-toggle",
                    class = "theme-toggle",
                    type = "button",
                    `aria-label` = "Toggle theme",

                    tags$span(
                        class = "theme-icon theme-icon-moon",
                        "☾"
                    ),

                    tags$span(
                        class = "theme-icon theme-icon-sun",
                        "☀"
                    )
                )
            ),

            # ============================
            # FILTERS
            # ============================

            tags$section(
                class = "analytics-section",

                tags$div(
                    class = "analytics-controls",
                
                    tags$div(
                        class = "control",
                
                        tags$label(
                            `for` = "time_unit",
                            "Time unit"
                        ),
                
                        selectInput(
                            "time_unit",
                            label = NULL,
                            choices = c(
                                "Hour" = "h",
                                "Day" = "d",
                                "Week" = "w",
                                "Month" = "m",
                                "Year" = "y"
                            ),
                            selected = "h"
                        )
                    ),
                
                    tags$div(
                        class = "control",
                
                        tags$label(
                            `for` = "last_n",
                            "Last"
                        ),
                
                        numericInput(
                            "last_n",
                            label = NULL,
                            value = 30,
                            min = 1
                        )
                    ),
                
                    tags$div(
                        class = "control control-submit",
                
                        tags$label(
                            class = "control-submit-label",
                            "Apply"
                        ),
                
                        actionButton(
                            "send_filters",
                            "SEND",
                            class = "filter-submit"
                        )
                    )
                )


            ),

            # ============================
            # OVERVIEW
            # ============================

            tags$section(
                class = "analytics-section",

                tags$h2(
                    class = "section-title",
                    "Overview"
                ),

                tags$div(
                    class = "kpi-grid",

                    tags$article(
                        class = "kpi-card",

                        tags$div(
                            class = "kpi-label",
                            "Hits"
                        ),

                        tags$div(
                            class = "kpi-value",
                            textOutput(
                                "kpi_hits",
                                inline = TRUE
                            )
                        )
                    ),

                    tags$article(
                        class = "kpi-card",

                        tags$div(
                            class = "kpi-label",
                            "Unique IPs"
                        ),

                        tags$div(
                            class = "kpi-value",
                            textOutput(
                                "kpi_ips",
                                inline = TRUE
                            )
                        )
                    ),

                    tags$article(
                        class = "kpi-card",

                        tags$div(
                            class = "kpi-label",
                            "Pages"
                        ),

                        tags$div(
                            class = "kpi-value",
                            textOutput(
                                "kpi_pages",
                                inline = TRUE
                            )
                        )
                    ),

                    tags$article(
                        class = "kpi-card",

                        tags$div(
                            class = "kpi-label",
                            "Median read time"
                        ),

                        tags$div(
                            class = "kpi-value",
                            textOutput(
                                "kpi_med_readtime",
                                inline = TRUE
                            )
                        )
                    )
                ),

                tags$div(
                    class = "analytics-grid analytics-grid-2",

                    tags$article(
                        class = "analytics-card",

                        tags$h3(
                            class = "card-title",
                            "Traffic distribution"
                        ),

                        plotlyOutput(
                            "pie_chart",
                            height = "360px"
                        )
                    ),

                    tags$article(
                        class = "analytics-card",

                        tags$h3(
                            class = "card-title",
                            "Traffic over time"
                        ),

                        plotlyOutput(
                            "graph",
                            height = "360px"
                        )
                    )
                )
            ),

            # ============================
            # PAGES
            # ============================

            tags$section(
                class = "analytics-section",

                tags$h2(
                    class = "section-title",
                    "Pages"
                ),

                tags$article(
                    class = "analytics-card",

                    tags$h3(
                        class = "card-title",
                        "Most visited pages"
                    ),

                    DT::DTOutput("mytable")
                ),

                tags$article(
                    class = "analytics-card",

                    tags$h3(
                        class = "card-title",
                        "Reading time"
                    ),

                    DT::DTOutput("read_time")
                )
            ),

            # ============================
            # REFERRERS
            # ============================

            tags$section(
                class = "analytics-section",

                tags$h2(
                    class = "section-title",
                    "Referrers"
                ),

                tags$article(
                    class = "analytics-card",

                    plotlyOutput(
                        "refdata",
                        height = "420px"
                    )
                )
            ),

            # ============================
            # GEOLOCATION
            # ============================

            tags$section(
                class = "analytics-section",
            
                tags$h2(
                    class = "section-title",
                    "Geolocation"
                ),
            
                tags$div(
                    class = "analytics-controls",
            
                    tags$div(
                        class = "control",
            
                        tags$label(
                            `for` = "upload_asn_mmdb",
                            "ASN database"
                        ),
            
                        fileInput(
                            "upload_asn_mmdb",
                            label = NULL,
                            accept = ".mmdb"
                        )
                    ),
            
                    tags$div(
                        class = "control",
            
                        tags$label(
                            `for` = "upload_city_mmdb",
                            "City database"
                        ),
            
                        fileInput(
                            "upload_city_mmdb",
                            label = NULL,
                            accept = ".mmdb"
                        )
                    )
                ),
            
                tags$div(
                    class = "mmdb-status",
                    uiOutput("mmdb_status")
                ),
            
                tags$div(
                    class = "map-toolbar",
            
                    actionButton(
                        inputId = "update_map",
                        label = "Update Map"
                    )
                ),
            
                tags$article(
                    class = "analytics-card analytics-map",
            
                    leaflet::leafletOutput(
                        "map",
                        height = "650px"
                    )
                )
            )
        )
    )
)

ui <- secure_app(
  ui_app,
  enable_admin = FALSE,
  choose_language = FALSE,

  head_auth = tags$head(
    tags$link(
      rel = "stylesheet",
      href = "css/auth.css"
    ),
    
    tags$script(src = "js/auth.js"),

    # Apply the saved theme immediately.
    tags$script(
      HTML("
        const savedTheme = localStorage.getItem('theme');

        if (savedTheme) {
          document.documentElement.dataset.theme = savedTheme;
        }
      ")
    ),

    # Authentication-page theme toggle.
    tags$script(
      HTML("
        document.addEventListener('click', function(event) {
          const toggle = event.target.closest('#auth-theme-toggle');

          if (!toggle) {
            return;
          }

          const root = document.documentElement;
          const isDark = root.dataset.theme === 'dark';

          root.dataset.theme = isDark
            ? 'light'
            : 'dark';

          localStorage.setItem(
            'theme',
            root.dataset.theme
          );
        });
      ")
    )
  ),

  tags_top = div(
    class = "auth-top",

    div(
      class = "auth-brand",
      tags$h1("NGINX"),
      tags$p("ACCESS LOG ANALYZER")
    ),

    tags$button(
      id = "auth-theme-toggle",
      class = "auth-theme-toggle",
      type = "button",
      `aria-label` = "Toggle theme",

      tags$span(
        class = "auth-theme-icon auth-theme-icon-moon",
        "☾"
      ),

      tags$span(
        class = "auth-theme-icon auth-theme-icon-sun",
        "☀"
      )
    )
  )
)


