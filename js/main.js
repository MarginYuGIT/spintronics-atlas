/* ==========================================================================
   main.js — 公共交互控制：主题切换、阅读进度、移动端菜单、术语抽屉、
             侧边目录联动、器件性能柱状图、时间轴筛选与知识自测评分
   ========================================================================== */
(function (global) {
  "use strict";

  var Spintronics = (global.Spintronics = global.Spintronics || {});

  /* ---------- 1. 浅色/深色主题管理 ---------- */
  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem("spintronics-theme");
    } catch (e) {
      saved = null;
    }

    var initial = saved === "dark" ? "dark" : "light";
    applyTheme(initial, false);

    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(current === "dark" ? "light" : "dark", true);
      });
    }
  }

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    var btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.textContent = theme === "dark" ? "◐ 浅色学术" : "◑ 深色示波";
      btn.setAttribute("aria-label", theme === "dark" ? "切换为浅色学术主题" : "切换为深色示波主题");
    }
    if (persist) {
      try {
        localStorage.setItem("spintronics-theme", theme);
      } catch (e) {
        /* 离线隐私模式下忽略存储异常 */
      }
    }
    // 通知 Canvas 仿真器重绘以匹配主题色彩
    document.dispatchEvent(new CustomEvent("spintronics:themechange", { detail: { theme: theme } }));
  }

  /* 获取当前主题下的 Canvas 调色板（供各物理仿真脚本调用） */
  Spintronics.getCanvasPalette = function () {
    var isDark = document.documentElement.getAttribute("data-theme") === "dark";
    if (isDark) {
      return {
        bg: "#0f151d",
        panelBg: "#141a23",
        grid: "rgba(226, 232, 240, 0.08)",
        axis: "#4b5a72",
        text: "#e2e8f0",
        muted: "#8b9cb5",
        spinUp: "#60a5fa",
        spinDown: "#fb923c",
        teal: "#2dd4bf",
        amber: "#fbbf24",
        trail: "rgba(96, 165, 250, 0.72)",
        sphereStroke: "rgba(148, 163, 184, 0.25)",
        barrier: "rgba(45, 212, 191, 0.22)",
        fmPinned: "rgba(96, 165, 250, 0.16)",
        fmFree: "rgba(251, 146, 60, 0.16)"
      };
    }
    return {
      bg: "#ffffff",
      panelBg: "#f8fafc",
      grid: "rgba(15, 23, 42, 0.065)",
      axis: "#94a3b8",
      text: "#121826",
      muted: "#64748b",
      spinUp: "#1d4ed8",
      spinDown: "#c2410c",
      teal: "#0f766e",
      amber: "#b45309",
      trail: "rgba(29, 78, 216, 0.65)",
      sphereStroke: "rgba(100, 116, 139, 0.28)",
      barrier: "rgba(15, 118, 110, 0.16)",
      fmPinned: "rgba(29, 78, 216, 0.11)",
      fmFree: "rgba(194, 65, 12, 0.11)"
    };
  };

  /* ---------- 2. 顶部阅读进度条与移动端菜单 ---------- */
  function initHeaderTools() {
    var bar = document.getElementById("scroll-progress");
    if (bar) {
      var onScroll = function () {
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.min(100, Math.max(0, (window.scrollY / docH) * 100)) : 0;
        bar.style.width = ratio.toFixed(1) + "%";
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    var menuBtn = document.getElementById("menu-toggle");
    var nav = document.getElementById("site-nav");
    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  /* ---------- 3. 专业术语速查抽屉（全局动态注入） ---------- */
  function initGlossaryDrawer() {
    var triggers = document.querySelectorAll("[data-open-glossary]");
    if (!triggers.length || !Spintronics.GLOSSARY) return;

    var backdrop = document.createElement("div");
    backdrop.className = "drawer-backdrop";
    backdrop.id = "glossary-backdrop";

    var drawer = document.createElement("aside");
    drawer.className = "glossary-drawer";
    drawer.id = "glossary-drawer";
    drawer.setAttribute("aria-label", "自旋电子学专业术语表");
    drawer.innerHTML =
      '<div class="drawer-header">' +
      '  <div>' +
      '    <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--spin-up);letter-spacing:0.06em;">GLOSSARY</div>' +
      '    <strong style="font-size:1.05rem;">专业术语速查表</strong>' +
      '  </div>' +
      '  <button type="button" class="btn btn-secondary btn-sm" id="glossary-close">关闭 ✕</button>' +
      '</div>' +
      '<div class="drawer-search">' +
      '  <input type="search" id="glossary-input" placeholder="检索中英文术语，例如：TMR、STT、阻尼、斯格明子..." autocomplete="off">' +
      '</div>' +
      '<div class="drawer-body" id="glossary-list"></div>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    var listEl = document.getElementById("glossary-list");
    var inputEl = document.getElementById("glossary-input");
    var closeBtn = document.getElementById("glossary-close");

    function renderList(keyword) {
      var q = (keyword || "").trim().toLowerCase();
      var items = Spintronics.GLOSSARY.filter(function (g) {
        if (!q) return true;
        return (
          g.term.toLowerCase().indexOf(q) !== -1 ||
          g.en.toLowerCase().indexOf(q) !== -1 ||
          g.desc.toLowerCase().indexOf(q) !== -1
        );
      });

      if (!items.length) {
        listEl.innerHTML = '<p class="muted" style="font-size:0.88rem;">未找到匹配的术语条目。</p>';
        return;
      }

      listEl.innerHTML = items
        .map(function (g) {
          return (
            '<div class="glossary-entry">' +
            '  <div class="glossary-term">' + escapeHtml(g.term) + '</div>' +
            '  <div class="glossary-en">' + escapeHtml(g.en) + '</div>' +
            '  <p class="glossary-desc">' + escapeHtml(g.desc) + '</p>' +
            '</div>'
          );
        })
        .join("");
    }

    function openDrawer() {
      backdrop.classList.add("open");
      drawer.classList.add("open");
      renderList(inputEl.value);
      setTimeout(function () {
        inputEl.focus();
      }, 150);
    }

    function closeDrawer() {
      backdrop.classList.remove("open");
      drawer.classList.remove("open");
    }

    triggers.forEach(function (t) {
      t.addEventListener("click", openDrawer);
    });
    backdrop.addEventListener("click", closeDrawer);
    closeBtn.addEventListener("click", closeDrawer);
    inputEl.addEventListener("input", function () {
      renderList(inputEl.value);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("open")) {
        closeDrawer();
      }
    });
  }

  /* ---------- 4. 侧边目录滚动联动 (physics.html) ---------- */
  function initTocScrollSpy() {
    var tocLinks = document.querySelectorAll(".toc-link[href^='#']");
    if (!tocLinks.length) return;

    var sections = [];
    tocLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var sec = document.getElementById(id);
      if (sec) sections.push({ id: id, el: sec, link: link });
    });

    function updateActive() {
      var scrollPos = window.scrollY + 120;
      var current = sections[0];
      for (var i = 0; i < sections.length; i++) {
        if (sections[i].el.offsetTop <= scrollPos) {
          current = sections[i];
        }
      }
      sections.forEach(function (s) {
        s.link.classList.toggle("active", s === current);
      });
    }

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();
  }

  /* ---------- 5. 存储器件多维性能对标图 (devices.html) ---------- */
  function initMemoryBenchmark() {
    var barsContainer = document.getElementById("bench-bars");
    var tabs = document.querySelectorAll("[data-bench-metric]");
    var tableBody = document.getElementById("memory-table-body");
    if (!Spintronics.MEMORY_BENCHMARKS) return;

    var data = Spintronics.MEMORY_BENCHMARKS;

    if (tableBody) {
      tableBody.innerHTML = data
        .map(function (row) {
          var hl = row.type === "spin" || row.type === "sot" ? ' class="row-highlight"' : "";
          var badge =
            row.type === "spin"
              ? '<span class="tag tag-up">自旋存储</span>'
              : row.type === "sot"
              ? '<span class="tag tag-teal">三端自旋</span>'
              : "";
          return (
            "<tr" + hl + ">" +
            "<td><strong>" + escapeHtml(row.name) + "</strong> " + badge + "</td>" +
            "<td>" + escapeHtml(row.nonVolatile) + "</td>" +
            '<td class="mono">' + escapeHtml(row.writeNs) + "</td>" +
            '<td class="mono">' + escapeHtml(row.endurance) + "</td>" +
            '<td class="mono">' + escapeHtml(row.cellSize) + "</td>" +
            "<td>" + escapeHtml(row.standbyPower) + "</td>" +
            "<td>" + escapeHtml(row.role) + "</td>" +
            "</tr>"
          );
        })
        .join("");
    }

    if (!barsContainer || !tabs.length) return;

    var metricConfig = {
      write: { scoreKey: "writeScore", labelKey: "writeNs", note: "写入速度综合评分（越长越快，基于典型写入延迟对数标度）" },
      endurance: { scoreKey: "enduranceScore", labelKey: "endurance", note: "可擦写循环耐久性（越长越耐用，基于循环次数数量级标度）" },
      density: { scoreKey: "densityScore", labelKey: "cellSize", note: "存储面密度（越长越紧凑，对应更小的单元面积 F²）" },
      power: { scoreKey: "powerScore", labelKey: "standbyPower", note: "静态保持能效（越长越省电，非易失器件静态功耗近零）" }
    };

    var noteEl = document.getElementById("bench-note");

    function renderBars(metric) {
      var cfg = metricConfig[metric] || metricConfig.write;
      if (noteEl) noteEl.textContent = cfg.note;

      barsContainer.innerHTML = data
        .map(function (item) {
          var cls = item.type === "spin" ? " is-spin" : item.type === "sot" ? " is-sot" : "";
          return (
            '<div class="bench-row">' +
            '  <div class="bench-name">' + escapeHtml(item.name) + "</div>" +
            '  <div class="bench-track"><div class="bench-fill' + cls + '" style="width:' + item[cfg.scoreKey] + '%"></div></div>' +
            '  <div class="bench-val">' + escapeHtml(item[cfg.labelKey]) + "</div>" +
            "</div>"
          );
        })
        .join("");
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        tabs.forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        renderBars(btn.getAttribute("data-bench-metric"));
      });
    });

    renderBars("write");
  }

  /* ---------- 6. 发展历程筛选 + 参考文献 + 知识自测 (history.html) ---------- */
  function initHistoryPage() {
    var tlList = document.getElementById("timeline-list");
    var filterBtns = document.querySelectorAll("[data-tl-filter]");

    if (tlList && Spintronics.TIMELINE) {
      var renderTimeline = function (cat) {
        var items = Spintronics.TIMELINE.filter(function (it) {
          return cat === "all" || it.cat === cat;
        });
        tlList.innerHTML = items
          .map(function (it) {
            var nobelTag = it.nobel ? '<span class="tag tag-down">诺贝尔物理学奖里程碑</span>' : "";
            return (
              '<article class="timeline-item' + (it.nobel ? " is-nobel" : "") + '">' +
              '  <div class="timeline-head">' +
              '    <span class="timeline-year">' + escapeHtml(it.year) + "</span>" +
              '    <span class="tag tag-up">' + escapeHtml(it.catLabel) + "</span>" +
              nobelTag +
              "  </div>" +
              '  <h3 style="margin-bottom:0.28rem;">' + escapeHtml(it.title) + "</h3>" +
              '  <div class="mono muted" style="font-size:0.78rem;margin-bottom:0.45rem;">' + escapeHtml(it.authors) + "</div>" +
              '  <p style="margin:0;font-size:0.92rem;">' + escapeHtml(it.desc) + "</p>" +
              "</article>"
            );
          })
          .join("");
      };

      filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
          filterBtns.forEach(function (b) { b.classList.remove("active"); });
          btn.classList.add("active");
          renderTimeline(btn.getAttribute("data-tl-filter"));
        });
      });
      renderTimeline("all");
    }

    // 参考文献渲染
    var refList = document.getElementById("ref-list");
    if (refList && Spintronics.REFERENCES) {
      refList.innerHTML = Spintronics.REFERENCES.map(function (r) {
        return (
          '<li class="ref-item">' +
          '  <span class="ref-num">[' + r.id + "]</span>" +
          "  <span>" + escapeHtml(r.text) + "</span>" +
          "</li>"
        );
      }).join("");
    }

    // 知识自测
    var quizContainer = document.getElementById("quiz-container");
    var submitBtn = document.getElementById("quiz-submit");
    var resetBtn = document.getElementById("quiz-reset");
    var summaryEl = document.getElementById("quiz-summary");
    if (!quizContainer || !Spintronics.QUIZ) return;

    var userChoices = {};
    var graded = false;
    var letters = ["A", "B", "C", "D"];

    function renderQuiz() {
      graded = false;
      userChoices = {};
      if (summaryEl) {
        summaryEl.classList.remove("show");
        summaryEl.innerHTML = "";
      }
      quizContainer.innerHTML = Spintronics.QUIZ.map(function (item, idx) {
        var optsHtml = item.options
          .map(function (opt, oIdx) {
            return (
              '<button type="button" class="quiz-opt" data-q="' + idx + '" data-opt="' + oIdx + '">' +
              '  <span class="mono" style="margin-right:0.4rem;">' + letters[oIdx] + ".</span>" +
              escapeHtml(opt) +
              "</button>"
            );
          })
          .join("");

        return (
          '<div class="quiz-card" data-card="' + idx + '">' +
          '  <div class="quiz-q">' + escapeHtml(item.q) + "</div>" +
          '  <div class="quiz-options">' + optsHtml + "</div>" +
          '  <div class="quiz-explain" id="quiz-exp-' + idx + '">' +
          '    <strong>物理解析：</strong>' + escapeHtml(item.explain) +
          "  </div>" +
          "</div>"
        );
      }).join("");

      quizContainer.querySelectorAll(".quiz-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (graded) return;
          var qIdx = Number(btn.getAttribute("data-q"));
          var oIdx = Number(btn.getAttribute("data-opt"));
          userChoices[qIdx] = oIdx;

          var siblings = quizContainer.querySelectorAll('.quiz-opt[data-q="' + qIdx + '"]');
          siblings.forEach(function (s) { s.classList.remove("selected"); });
          btn.classList.add("selected");
        });
      });
    }

    if (submitBtn) {
      submitBtn.addEventListener("click", function () {
        graded = true;
        var total = Spintronics.QUIZ.length;
        var correct = 0;
        var answered = Object.keys(userChoices).length;

        Spintronics.QUIZ.forEach(function (item, idx) {
          var chosen = userChoices[idx];
          var opts = quizContainer.querySelectorAll('.quiz-opt[data-q="' + idx + '"]');
          opts.forEach(function (btn) {
            var oIdx = Number(btn.getAttribute("data-opt"));
            btn.classList.remove("selected");
            if (oIdx === item.answer) {
              btn.classList.add("correct");
            } else if (chosen === oIdx && chosen !== item.answer) {
              btn.classList.add("wrong");
            }
          });
          if (chosen === item.answer) correct++;
          var exp = document.getElementById("quiz-exp-" + idx);
          if (exp) exp.classList.add("show");
        });

        var pct = Math.round((correct / total) * 100);
        var comment =
          pct === 100
            ? "全部答对！你已扎实掌握自旋电子学的核心物理与器件概念。"
            : pct >= 75
            ? "掌握良好！可结合解析回顾错题，或前往仿真实验台直观验证。"
            : "建议结合「物理机理」章节与「仿真实验台」进一步巩固核心公式与物理图像。";

        if (summaryEl) {
          summaryEl.innerHTML =
            "<strong>自测成绩：" + correct + " / " + total + "（" + pct + "%）</strong>" +
            (answered < total ? " · 有 " + (total - answered) + " 题未作答。" : " · 已全部作答。") +
            "<div style='margin-top:0.35rem;color:var(--text-secondary);font-size:0.9rem;'>" + comment + "</div>";
          summaryEl.classList.add("show");
          summaryEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", renderQuiz);
    }

    renderQuiz();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ---------- 初始化入口 ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initHeaderTools();
    initGlossaryDrawer();
    initTocScrollSpy();
    initMemoryBenchmark();
    initHistoryPage();
  });
})(window);
