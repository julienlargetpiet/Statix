function(input, output, session) {

  res_auth <- secure_server(
    check_credentials = check_credentials(credentials),
    keep_token = TRUE
  )

  # ============================================================
  # MMDB DATABASES
  # ============================================================

  mmdb_bump <- reactiveVal(0)

  filter_params <- eventReactive(
      input$send_filters,
      {
          list(
              time_unit = input$time_unit,
              last_n = input$last_n
          )
      },
      ignoreNULL = FALSE
  )

  observeEvent(input$upload_asn_mmdb, {

    req(input$upload_asn_mmdb)

    src <- input$upload_asn_mmdb$datapath
    dst <- asn_db_path

    ok <- file.copy(
      src,
      dst,
      overwrite = TRUE
    )

    if (!ok) {
      showNotification(
        paste("Failed to write:", dst),
        type = "error"
      )

      return()
    }

    clear_ip_caches()

    mmdb_bump(mmdb_bump() + 1)

    showNotification(
      "ASN DB uploaded and installed.",
      type = "message"
    )
  })


  observeEvent(input$upload_city_mmdb, {

    req(input$upload_city_mmdb)

    src <- input$upload_city_mmdb$datapath
    dst <- geo_db_path

    ok <- file.copy(
      src,
      dst,
      overwrite = TRUE
    )

    if (!ok) {
      showNotification(
        paste("Failed to write:", dst),
        type = "error"
      )

      return()
    }

    clear_ip_caches()

    mmdb_bump(mmdb_bump() + 1)

    showNotification(
      "City DB uploaded and installed.",
      type = "message"
    )
  })


  output$mmdb_status <- renderUI({

    mmdb_bump()

    asn_ok <- file.exists(asn_db_path)
    city_ok <- file.exists(geo_db_path)

    tags$div(
      tags$small(
        HTML(
          paste0(
            "<b>ASN DB:</b> ",
            if (asn_ok) "✅ present" else "❌ missing",
            "<br><b>City DB:</b> ",
            if (city_ok) "✅ present" else "❌ missing"
          )
        )
      )
    )
  })


  # ============================================================
  # RAW DATA
  # ============================================================

  t <- Sys.time()

  raw_data <- load_raw_data(file_path)

  log_step(
    "Read First",
    t,
    raw_data
  )


  # ============================================================
  # FILTERED DATA
  # ============================================================

  filtered_data <- reactive({

    # Recompute after an MMDB upload.
    mmdb_bump()

    params <- filter_params()
    
    req(
        params$time_unit,
        params$last_n
    )

    df <- raw_data

    req(nrow(df) > 0)

    t <- Sys.time()


    # ----------------------------------------------------------
    # TIME WINDOW FILTER
    # ----------------------------------------------------------

    last <- params$last_n * mult_map[[params$time_unit]]

    cutoff <- max(df$date) - last

    df <- df[date >= cutoff]

    log_step(
      "Time Window",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # USER AGENT FILTER
    # ----------------------------------------------------------

    ua_unique <- unique(df$ua)

    ua_is_bot <- setNames(
      grepl(
        bot_regex,
        ua_unique,
        ignore.case = TRUE,
        perl = TRUE
      ),
      ua_unique
    )

    df <- df[!ua_is_bot[ua]]

    log_step(
      "UA AGENT",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # ASSET HEURISTIC
    # ----------------------------------------------------------

    css_clients <- df[
      endsWith(
        tolower(target),
        ".css"
      ),
      unique(ip)
    ]

    df <- df[ip %in% css_clients]

    log_step(
      "Asset heuristic",
      t,
      df
    )

    t <- Sys.time()

    if (nrow(df) == 0) {
      return(df)
    }


    # ----------------------------------------------------------
    # ARTICLE FILTERING
    # ----------------------------------------------------------

    df <- df[
      grepl(
        "^/articles/.*\\.html$",
        target,
        ignore.case = TRUE
      )
    ]

    log_step(
      "Article filtering",
      t,
      df
    )

    t <- Sys.time()

    if (nrow(df) == 0) {
      return(df)
    }


    # ----------------------------------------------------------
    # RATE HEURISTIC
    # ----------------------------------------------------------

    df[
      ,
      sec := lubridate::floor_date(
        date,
        unit = "second"
      )
    ]

    df <- df[
      df[
        ,
        .I[.N < 10],
        by = .(ip, sec)
      ]$V1
    ]

    df[, sec := NULL]

    log_step(
      "Rate heuristic",
      t,
      df
    )

    t <- Sys.time()

    if (nrow(df) == 0) {
      return(df)
    }


    # ----------------------------------------------------------
    # READING-TIME HEURISTIC
    # ----------------------------------------------------------

    data.table::setorder(
      df,
      ip,
      date
    )

    df[
      ,
      next_date := shift(
        date,
        type = "lead"
      ),
      by = ip
    ]

    df[
      ,
      time_on_page := data.table::fcoalesce(
        as.numeric(
          difftime(
            next_date,
            date,
            units = "secs"
          )
        ),
        -1
      )
    ]

    df <- df[
      time_on_page == -1 |
        (
          time_on_page > 5 &
          time_on_page < 3600
        )
    ]

    df[, next_date := NULL]

    log_step(
      "Read time heuristic",
      t,
      df
    )

    t <- Sys.time()

    if (nrow(df) == 0) {
      return(df)
    }


    # ----------------------------------------------------------
    # ASN ENRICHMENT
    # ----------------------------------------------------------

    ips <- sort(
      unique(df$ip)
    )

    asn_data <- lookup_asns(
      ips,
      db_path = asn_db_path
    )

    # Left join.
    df <- asn_data[
      df,
      on = "ip"
    ]

    log_step(
      "ASN Enrichment",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # CLOUD ASN REPEATED RANGE BURST
    # ----------------------------------------------------------

    data.table::setorder(
      df,
      date
    )

    df[
      ,
      is_cloud_asn := grepl(
        cloud_asn_regex,
        asn_org,
        ignore.case = TRUE
      )
    ]

    df[
      ,
      asn_org_clean := data.table::fcoalesce(
        asn_org,
        "UNKNOWN_ASN"
      )
    ]

    df[
      ,
      ip_16 := sub(
        "\\.[0-9]+\\.[0-9]+$",
        "",
        ip
      )
    ]

    df[
      ,
      asn_changed :=
        asn_org_clean != shift(
          asn_org_clean,
          type = "lag",
          fill = first(asn_org_clean)
        )
    ]

    df[
      ,
      asn_bucket := cumsum(asn_changed)
    ]

    df <- df[
      df[
        ,
        if (!first(is_cloud_asn) || .N == 1L) {
          .I
        },
        by = .(asn_bucket, ip_16)
      ]$V1
    ]

    df[
      ,
      c(
        "asn_org_clean",
        "ip_16",
        "asn_changed",
        "asn_bucket"
      ) := NULL
    ]

    log_step(
      "ASN filtering 1",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # /24 + HALF-HOUR CLOUD HEURISTIC
    # ----------------------------------------------------------

    df[
      ,
      ip_24 := sub(
        "\\.[0-9]+$",
        "",
        ip
      )
    ]

    df[
      ,
      half_hour_bucket := lubridate::floor_date(
        date,
        unit = "30 minutes"
      )
    ]

    df <- df[
      df[
        ,
        .I[
          .N == 1L |
            !is_cloud_asn
        ],
        by = .(
          half_hour_bucket,
          ip_24
        )
      ]$V1
    ]

    df[
      ,
      c(
        "ip_24",
        "is_cloud_asn",
        "half_hour_bucket"
      ) := NULL
    ]

    log_step(
      "ASN filtering 2",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # IP EXCLUSION
    # ----------------------------------------------------------

    df <- df[
      !grepl(
        ip_exclude,
        ip
      )
    ]

    log_step(
      "IP Exclusion",
      t,
      df
    )

    t <- Sys.time()


    # ----------------------------------------------------------
    # HONEY POTS
    # ----------------------------------------------------------

    bad_ip <- df[
      target %chin% honey_pots |
        referer %chin% honey_pots,
      unique(ip)
    ]

    df <- df[
      !(ip %chin% bad_ip)
    ]

    grp_expr <-
      "https?://(www\\.)?julienlargetpiet\\.tech/articles/[0-9]+\\.html"

    bad_ip <- df[
      grepl(grp_expr, target) |
        grepl(grp_expr, referer),
      unique(ip)
    ]

    df <- df[
      !(ip %chin% bad_ip)
    ]

    log_step(
      "HONEY POTS",
      t,
      df
    )

    df
  })


  # ============================================================
  # GEO ENRICHMENT
  # ============================================================

  geo_enriched_data <- reactive({

    t <- Sys.time()

    df <- filtered_data()

    req(nrow(df) > 0)

    ips <- sort(
      unique(df$ip)
    )

    geo <- lookup_ips(
      ips,
      db_path = geo_db_path
    )

    if (nrow(geo) > 0) {
      df <- geo[
        df,
        on = "ip"
      ]
    }

    log_step(
      "GEO Enrichment",
      t,
      df
    )

    df
  })


  # ============================================================
  # KPIs
  # ============================================================

  output$kpi_hits <- renderText({

    df <- filtered_data()

    format(
      nrow(df),
      big.mark = " "
    )
  })


  output$kpi_ips <- renderText({

    df <- filtered_data()

    format(
      dplyr::n_distinct(df$ip),
      big.mark = " "
    )
  })


  output$kpi_pages <- renderText({

    df <- filtered_data()

    format(
      dplyr::n_distinct(df$target),
      big.mark = " "
    )
  })


  output$kpi_med_readtime <- renderText({

    df <- filtered_data()

    t <- Sys.time()

    req(nrow(df) > 0)

    median_time <- df[
      !is.na(time_on_page) &
        time_on_page > 0 &
        time_on_page < 3600,
      median(time_on_page)
    ]

    if (is.na(median_time)) {
      return("—")
    }

    mins <- floor(
      median_time / 60
    )

    secs <- round(
      median_time %% 60
    )

    log_step(
      "KPI MEDIAN READTIME",
      t,
      df
    )

    sprintf(
      "%02d:%02d",
      mins,
      secs
    )
  })


  # ============================================================
  # READING TIME STATS
  # ============================================================

  article_readtime_stats <- reactive({

    df <- filtered_data()

    t <- Sys.time()

    req(nrow(df) > 0)

    df <- df[
      time_on_page > 3 &
        time_on_page < 3600
    ]

    df <- df[
      ,
      .(
        median_readtime = median(time_on_page),
        valid_reads = .N
      ),
      by = target
    ]

    data.table::setorder(
      df,
      -median_readtime
    )

    log_step(
      "READTIME STATS",
      t,
      df
    )

    df
  })


  # ============================================================
  # PIE CHART
  # ============================================================

  output$pie_chart <- renderPlotly({

    input$dark_mode

    df <- filtered_data()

    req(nrow(df) > 0)

    df <- df[
      ,
      .(
        hits = .N
      ),
      by = target
    ]

    data.table::setorder(
      df,
      -hits
    )

    n <- nrow(df)

    topn <- 5L

    top <- df[
      seq_len(
        min(n, topn)
      )
    ]

    if (n > topn) {

      other_hits <- df[
        (topn + 1):n,
        sum(hits)
      ]

      top <- data.table::rbindlist(
        list(
          top,
          data.table::data.table(
            target = "Other",
            hits = other_hits
          )
        ),
        use.names = TRUE,
        fill = TRUE
      )
    }

    plot_ly(
      data = top,
      labels = ~target,
      values = ~hits,
      type = "pie",
      textinfo = "none",
      insidetextorientation = "radial"
    ) %>%
      layout(
        title = list(
          text = "Most visited targets (Top 5 + Other)"
        ),
        showlegend = TRUE
      ) %>%
      chart_theme(
        dark = input$dark_mode
      )
  })


  # ============================================================
  # TRAFFIC OVER TIME
  # ============================================================

  output$graph <- renderPlotly({

    df <- filtered_data()

    req(nrow(df) > 0)

    interval <-
      interval_map[[input$time_unit]]

    target_group <- df[
      ,
      .(
        hits = .N
      ),
      by = target
    ]

    data.table::setorder(
      target_group,
      -hits
    )

    # Keep the five most visited targets.
    target_group <- target_group[
      seq_len(
        min(5L, .N)
      ),
      target
    ]

    df <- df[
      target %in% target_group
    ]

    df[
      ,
      date_bucket :=
        lubridate::floor_date(
          date,
          unit = interval
        )
    ]

    df <- df[
      ,
      .(
        hits = .N
      ),
      by = .(
        target,
        date_bucket
      )
    ]

    plot_ly(
      data = df,
      x = ~date_bucket,
      y = ~hits,
      color = ~target,
      type = "scatter",
      mode = "lines+markers"
    ) %>%
      chart_theme(
        dark = input$dark_mode
      )
  })


  # ============================================================
  # REFERRERS
  # ============================================================

  output$refdata <- renderPlotly({

    df <- filtered_data()

    req(nrow(df) > 0)

    df <- df[
      ,
      .(
        hits = .N
      ),
      by = referer
    ]

    df[
      is.na(referer) |
        referer == "",
      referer := "(no referer)"
    ]

    df <- df[
      order(-hits)
    ][
      1:min(.N, 30)
    ]

    df[
      ,
      referer := factor(
        referer,
        levels = rev(referer)
      )
    ]

    plot_ly(
      data = df,
      y = ~referer,
      x = ~hits,
      type = "bar",
      orientation = "h"
    ) %>%
      chart_theme(
        dark = input$dark_mode
      )
  })


  # ============================================================
  # MOST VISITED PAGES TABLE
  # ============================================================

  output$mytable <- DT::renderDT({
  
    # Do not let a missing browser timezone prevent the table from rendering.
    client_tz <- input$client_tz
  
    if (
      is.null(client_tz) ||
      length(client_tz) == 0 ||
      !nzchar(client_tz)
    ) {
      client_tz <- "UTC"
    }
  
    df <- geo_enriched_data()
  
    validate(
      need(
        nrow(df) > 0,
        "No page data available for the selected period."
      )
    )
  
    df[, date := format(
      lubridate::with_tz(
        date,
        tzone = client_tz
      ),
      "%Y-%m-%d %H:%M:%S"
    )]
  
    data.table::setorder(
      df,
      -date
    )
  
    df[, target := paste0(
      '<a href="https://julienlargetpiet.tech',
      target,
      '" target="_blank">',
      target,
      "</a>"
    )]
  
    df[
      is.na(referer) | referer == "",
      referer := "NA"
    ]
  
    DT::datatable(
      df[, .(
        country,
        referer,
        asn_org,
        ip,
        date,
        target,
        time_on_page
      )],
      options = list(
        pageLength = 100,
        scrollX = TRUE,
        ordering = TRUE
      ),
      rownames = FALSE,
      escape = FALSE
    )
  })

  # ============================================================
  # READING TIME TABLE
  # ============================================================

  output$read_time <- renderDT({

    df <- article_readtime_stats()

    req(nrow(df) > 0)

    df[
      ,
      median_readtime := sprintf(
        "%02d:%02d",
        floor(median_readtime / 60),
        round(median_readtime %% 60)
      )
    ]

    datatable(
      df[
        ,
        .(
          target,
          median_readtime,
          valid_reads
        )
      ],
      options = list(
        pageLength = 20
      ),
      rownames = FALSE
    )
  })


  # ============================================================
  # MAP
  # ============================================================

 map_data <- reactive({

      df <- geo_enriched_data()

      df <- df[
          !is.na(lat) &
          !is.na(lon) &
          !is.na(country)
      ]


      # -----------------------------
      # Missing countries
      # -----------------------------

      missing_countries <- country_coords[
          unique(df[, .(country)]),
          on = "country"
      ][
          is.na(country_lat) |
          is.na(country_lon),
          country
      ]

      cat(
          "\nMISSING COUNTRIES\n",
          paste(missing_countries, collapse = "\n"),
          "\n"
      )


      # -----------------------------
      # Aggregate by country
      # -----------------------------

      df <- df[
          ,
          .(
              hits = .N,
              unique_ips = data.table::uniqueN(ip)
          ),
          by = country
      ]


      df <- country_coords[
          df,
          on = "country"
      ]


      df <- df[
          !is.na(country_lat) &
          !is.na(country_lon)
      ]

      df

  })


  output$map <- renderLeaflet({

      dark <- isTRUE(input$dark_mode)

      df <- map_data()


      # -----------------------------
      # Preserve previous map position
      # -----------------------------

      zoom <- input$map_zoom

      center <- input$map_center


      if (is.null(zoom)) {
          zoom <- 2
      }


      if (is.null(center)) {
          center <- list(
              lng = 0,
              lat = 20
          )
      }


      # -----------------------------
      # Theme
      # -----------------------------

      land_color <- if (dark) {
          "#222222"
      } else {
          "#ffffff"
      }


      border_color <- if (dark) {
          "#666666"
      } else {
          "#777777"
      }


      # -----------------------------
      # World map
      # -----------------------------

      map <- leaflet(
          options = leafletOptions(
              minZoom = 1,
              maxZoom = 6,
              scrollWheelZoom = FALSE,
              zoomAnimation = FALSE
          )
      ) %>%

          addPolygons(
              data = world_map,

              fillColor = land_color,
              fillOpacity = 1,

              color = border_color,
              weight = 0.7,

              smoothFactor = 0.5,

              options = pathOptions(
                  interactive = FALSE
              )
          ) %>%

          setView(
              lng = center$lng,
              lat = center$lat,
              zoom = zoom
          )


      # -----------------------------
      # Traffic markers
      # -----------------------------

      if (nrow(df) > 0L) {

          map <- map %>%

              addCircleMarkers(
                  data = df,

                  lng = ~country_lon,
                  lat = ~country_lat,

                  radius = ~pmin(
                      25,
                      pmax(
                          5,
                          sqrt(hits) * 3
                      )
                  ),

                  stroke = FALSE,

                  fillColor = "#a5453c",
                  fillOpacity = 0.75,

                  popup = ~paste0(
                      "<b>Country:</b> ",
                      country,

                      "<br><b>Total hits:</b> ",
                      hits,

                      "<br><b>Unique IPs:</b> ",
                      "<span style='color:#a5453c;'>",
                      unique_ips,
                      "</span>"
                  )
              )

      }


      map

  }) %>%
      bindEvent(
          input$update_map,
          ignoreNULL = FALSE
      )

}



