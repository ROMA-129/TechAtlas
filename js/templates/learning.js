
/* =========================================
   TechAtlas — Shared Learning System
   Curriculum + Lessons + Formulas + Diagrams
   ========================================= */

(async () => {
  "use strict";

  const app = window.TechAtlas;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);

  const courseId = params.get("course");
  const lessonId = params.get("lesson");
  const byId = (id) => document.getElementById(id);
  const messageBox = byId("learning-message");

  if (!app || !messageBox) {
    console.error("TechAtlas: Learning system is not ready.");
    return;
  }

  /* =========================================
     1. General Helpers
     ========================================= */

  const validId = (id) =>
    typeof id === "string" &&
    /^[a-z0-9-]+$/.test(id);

  const courseURL = (id) =>
    "index.html?course=" + encodeURIComponent(id);

  const lessonURL = (course, lesson) =>
    "lesson.html?course=" +
    encodeURIComponent(course) +
    "&lesson=" +
    encodeURIComponent(lesson);

  function make(tag, value = "", className = "") {
    const el = document.createElement(tag);

    if (value !== "") {
      el.textContent = String(value);
    }

    if (className) {
      el.className = className;
    }

    return el;
  }

  function bdi(value) {
    const el = make("bdi", value);

    el.dir = /[A-Za-z]/.test(String(value))
      ? "ltr"
      : "auto";

    return el;
  }

  function showError(error) {
    messageBox.hidden = false;
    messageBox.classList.add("error");
    messageBox.textContent = error;
  }

  function hideMessage() {
    messageBox.hidden = true;
    messageBox.classList.remove("error");
  }

  /* =========================================
     2. Progress System
     ========================================= */

  const completed = (id) => {
    const list = app.read("progress-" + id, []);

    return Array.isArray(list)
      ? list.filter(validId)
      : [];
  };

  const isCompleted = (id, lesson) =>
    completed(id).includes(lesson);

  const allLessons = (data) =>
    data.chapters.flatMap((chapter) =>
      chapter.lessons.map((lesson) => ({
        ...lesson,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        chapterFile: chapter.file
      }))
    );

  const availableLessons = (data) =>
    allLessons(data).filter(
      (lesson) => lesson.available === true
    );

  /* =========================================
     3. Load Course
     ========================================= */

  async function loadCourse() {
    if (!validId(courseId)) {
      throw new Error("Invalid course ID");
    }

    const catalog = await app.loadJSON(
      "data/courses/catalog.json"
    );

    if (!Array.isArray(catalog.courses)) {
      throw new Error("Invalid catalog");
    }

    const course = catalog.courses.find(
      (item) => item.id === courseId
    );

    if (!course) {
      throw new Error("Course not found");
    }

    const base =
      "data/courses/" + courseId + "/";

    const curriculum = await app.loadJSON(
      base + "curriculum.json"
    );

    if (
      !Array.isArray(curriculum.chapters) ||
      curriculum.chapters.some(
        (chapter) =>
          !Array.isArray(chapter.lessons)
      )
    ) {
      throw new Error("Invalid curriculum");
    }

    return {
      course,
      curriculum,
      base
    };
  }

  /* =========================================
     4. Load Lesson
     ========================================= */

  async function loadLesson(curriculum, base) {
    if (!validId(lessonId)) {
      throw new Error("Invalid lesson ID");
    }

    const meta = allLessons(curriculum).find(
      (item) =>
        item.id === lessonId &&
        item.available === true
    );

    if (!meta) {
      throw new Error("Lesson unavailable");
    }

    let data;

    if (meta.chapterFile) {
      if (
        !/^chapters\/[a-zA-Z0-9_-]+\.json$/.test(
          meta.chapterFile
        )
      ) {
        throw new Error("Invalid chapter path");
      }

      data = await app.loadJSON(
        base + meta.chapterFile
      );
    } else {
      data = await app.loadJSON(
        base + "lessons.json"
      );
    }

    const lesson = Array.isArray(data.lessons)
      ? data.lessons.find(
          (item) => item.id === lessonId
        )
      : data.lessons?.[lessonId];

    if (!lesson) {
      throw new Error("Lesson content missing");
    }

    return {
      lesson,
      meta
    };
  }

  /* =========================================
     5. Curriculum Renderer
     ========================================= */

  function renderCurriculum(course, curriculum) {
    byId("breadcrumb-course").textContent =
      course.title;

    byId("course-title").textContent =
      course.title;

    byId("course-description").textContent =
      curriculum.description ||
      course.description ||
      "";

    document.title =
      course.title + " | TechAtlas";

    const info = byId("course-meta");
    info.replaceChildren();

    [
      curriculum.level,
      curriculum.language,
      course.track
    ]
      .filter(Boolean)
      .forEach((item) => {
        info.appendChild(make("span", item));
      });

    const objectives = byId("course-objectives");
    objectives.replaceChildren();

    (curriculum.objectives || []).forEach(
      (item) => {
        objectives.appendChild(
          make("li", item)
        );
      }
    );

    const reference = byId("course-reference");

    reference.hidden =
      !curriculum.reference;

    reference.textContent =
      curriculum.reference
        ? "المرجع: " + curriculum.reference
        : "";

    /* Progress */

    const total = allLessons(curriculum);
    const published = availableLessons(curriculum);
    const done = completed(courseId);

    const count = published.filter(
      (item) => done.includes(item.id)
    ).length;

    const percent = total.length
      ? Math.round(
          count * 100 / total.length
        )
      : 0;

    byId("course-progress-percent").textContent =
      percent + "%";

    byId("course-progress-fill").style.width =
      percent + "%";

    byId("course-progress-track").setAttribute(
      "aria-valuenow",
      String(percent)
    );

    byId("course-progress-caption").textContent =
      `${count} من ${total.length} دروس مكتملة — المتاح الآن: ${published.length}`;

    /* Chapters */

    const chapters = byId("chapter-list");
    chapters.replaceChildren();

    curriculum.chapters.forEach(
      (chapter, chapterIndex) => {
        const details = make(
          "details",
          "",
          "panel chapter"
        );

        details.open = chapterIndex === 0;

        const summary = make("summary");
        const title = make(
          "div",
          "",
          "chapter-title"
        );

        const heading = make("strong");
        heading.appendChild(bdi(chapter.title));

        title.append(
          heading,
          make(
            "small",
            chapter.lessons.length + " دروس"
          )
        );

        summary.appendChild(title);
        details.appendChild(summary);

        const list = make(
          "div",
          "",
          "lesson-list"
        );

        chapter.lessons.forEach(
          (lesson, index) => {
            const active =
              lesson.available === true;

            const finished =
              active && done.includes(lesson.id);

            const item = make(
              "div",
              "",
              "lesson-item"
            );

            if (finished) {
              item.classList.add("completed");
            }

            if (!active) {
              item.classList.add("unavailable");
            }

            const label = make(
              "div",
              "",
              "lesson-item-title"
            );

            label.appendChild(
              make(
                "span",
                String(index + 1).padStart(2, "0")
              )
            );

            const strong = make("strong");
            strong.appendChild(
              bdi(lesson.title)
            );

            label.appendChild(strong);
            item.appendChild(label);

            if (active) {
              const link = make(
                "a",
                finished
                  ? "✓ راجع الدرس"
                  : "ابدأ الدرس"
              );

              link.href = lessonURL(
                courseId,
                lesson.id
              );

              item.appendChild(link);
            } else {
              item.appendChild(
                make(
                  "span",
                  "قريبًا",
                  "lesson-state"
                )
              );
            }

            list.appendChild(item);
          }
        );

        details.appendChild(list);
        chapters.appendChild(details);
      }
    );

    byId("curriculum-content").hidden = false;

    hideMessage();
  }

  /* =========================================
     6. MathML Formulas
     ========================================= */

  const mathNS =
    "http://www.w3.org/1998/Math/MathML";

  function mathTag(tag, value) {
    const el = document.createElementNS(
      mathNS,
      tag
    );

    if (value !== undefined) {
      el.textContent = String(value);
    }

    return el;
  }

  function mathRow(expression) {
    const row = mathTag("mrow");

    const tokens = String(expression ?? "")
      .match(
        /[A-Za-z]+|\d+(?:\.\d+)?|[^\s]/g
      ) || [];

    tokens.forEach((token) => {
      const kind =
        /^\d+(?:\.\d+)?$/.test(token)
          ? "mn"
          : /^[A-Za-z]+$/.test(token)
            ? "mi"
            : "mo";

      row.appendChild(
        mathTag(kind, token)
      );
    });

    return row;
  }

  function renderFormula(block) {
    const card = make(
      "div",
      "",
      "formula-card"
    );

    if (block.title) {
      card.appendChild(
        make("h3", block.title)
      );
    }

    const math = mathTag("math");
    math.setAttribute("display", "block");
    math.setAttribute("dir", "ltr");

    const row = mathTag("mrow");

    row.append(
      mathRow(block.variable || "L"),
      mathTag("mo", "=")
    );

    if (
      block.numerator != null &&
      block.denominator != null
    ) {
      const fraction = mathTag("mfrac");

      fraction.append(
        mathRow(block.numerator),
        mathRow(block.denominator)
      );

      row.appendChild(fraction);
    } else {
      row.appendChild(
        mathRow(block.expression ?? "0")
      );
    }

    /* Result after the equation */

    if (
      block.result != null &&
      String(block.result).trim() !== ""
    ) {
      row.append(
        mathTag("mo", "="),
        mathRow(block.result)
      );
    }

    math.appendChild(row);
    card.appendChild(math);

    if (block.description) {
      const desc = make(
        "p",
        block.description
      );

      desc.style.whiteSpace = "pre-line";

      card.appendChild(desc);
    }

    return card;
  }

  /* =========================================
     7. Lesson Blocks
     ========================================= */

  function renderBlock(block) {
    if (!block || typeof block !== "object") {
      return null;
    }

    const section = make(
      "section",
      "",
      "lesson-section"
    );

    switch (block.type) {
      case "heading": {
        const h = make(
          "h2",
          block.text || ""
        );

        h.setAttribute("dir", "auto");
        section.appendChild(h);
        break;
      }

      case "paragraph":
        section.appendChild(
          make("p", block.text || "")
        );
        break;

      case "list": {
        const list = make(
          block.ordered ? "ol" : "ul"
        );

        (block.items || []).forEach(
          (item) => {
            list.appendChild(
              make("li", item)
            );
          }
        );

        section.appendChild(list);
        break;
      }

      case "note": {
        const note = make(
          "div",
          "",
          "lesson-note" +
            (block.warning ? " warning" : "")
        );

        if (block.title) {
          note.appendChild(
            make("strong", block.title)
          );
        }

        note.appendChild(
          make("p", block.text || "")
        );

        section.appendChild(note);
        break;
      }

      case "formula":
        section.appendChild(
          renderFormula(block)
        );
        break;

      case "code": {
        const pre = make(
          "pre",
          "",
          "code-block"
        );

        pre.appendChild(
          make("code", block.code || "")
        );

        section.appendChild(pre);
        break;
      }

      case "example": {
        const box = make(
          "div",
          "",
          "example-box"
        );

        box.append(
          make(
            "h3",
            block.title || "مثال"
          ),
          make(
            "p",
            block.text || ""
          )
        );

        if (block.code) {
          const pre = make(
            "pre",
            "",
            "code-block"
          );

          pre.appendChild(
            make("code", block.code)
          );

          box.appendChild(pre);
        }

        section.appendChild(box);
        break;
      }

      case "table": {
        const wrapper = make(
          "div",
          "",
          "table-wrapper"
        );

        const table = make(
          "table",
          "",
          "lesson-table"
        );

        const thead = make("thead");
        const headerRow = make("tr");

        (block.headers || []).forEach(
          (name) => {
            const th = make("th", name);
            th.scope = "col";

            headerRow.appendChild(th);
          }
        );

        thead.appendChild(headerRow);

        const tbody = make("tbody");

        (block.rows || []).forEach(
          (values) => {
            const tr = make("tr");

            values.forEach((value) => {
              tr.appendChild(
                make("td", value)
              );
            });

            tbody.appendChild(tr);
          }
        );

        table.append(thead, tbody);
        wrapper.appendChild(table);

        section.appendChild(wrapper);
        break;
      }

      default:
        return null;
    }

    return section;
  }

  /* =========================================
     8. SVG Diagrams
     ========================================= */

  const svgNS =
    "http://www.w3.org/2000/svg";

  function svgTag(tag, props = {}, text = "") {
    const el = document.createElementNS(
      svgNS,
      tag
    );

    Object.entries(props).forEach(
      ([key, value]) => {
        el.setAttribute(
          key,
          String(value)
        );
      }
    );

    if (text !== "") {
      el.textContent = text;
    }

    return el;
  }

  function drawLine(
    svg,
    a,
    b,
    c,
    d,
    arrow = false
  ) {
    svg.appendChild(
      svgTag("line", {
        x1: a,
        y1: b,
        x2: c,
        y2: d,
        stroke: "currentColor",
        "stroke-width": 2.7,
        "stroke-linecap": "round"
      })
    );

    if (!arrow) return;

    const angle = Math.atan2(
      d - b,
      c - a
    );

    const length = 10;
    const width = 5;

    const p1 = [
      c - length * Math.cos(angle)
        + width * Math.sin(angle),
      d - length * Math.sin(angle)
        - width * Math.cos(angle)
    ];

    const p2 = [
      c - length * Math.cos(angle)
        - width * Math.sin(angle),
      d - length * Math.sin(angle)
        + width * Math.cos(angle)
    ];

    svg.appendChild(
      svgTag("polygon", {
        points:
          `${c},${d} ` +
          `${p1[0]},${p1[1]} ` +
          `${p2[0]},${p2[1]}`,
        fill: "currentColor"
      })
    );
  }

  function drawNode(svg, x, y, label) {
    svg.appendChild(
      svgTag("circle", {
        cx: x,
        cy: y,
        r: 15,
        fill:
          "var(--surface-secondary, #242036)",
        stroke: "currentColor",
        "stroke-width": 2.7
      })
    );

    svg.appendChild(
      svgTag(
        "text",
        {
          x,
          y: y + 4,
          fill: "var(--text, #eee)",
          "text-anchor": "middle",
          "font-family":
            "Arial, sans-serif",
          "font-size": 11,
          "font-weight": 700
        },
        label
      )
    );
  }

  function drawDiagram(type) {
    const svg = svgTag("svg", {
      viewBox: "0 0 260 155",
      role: "img",
      "aria-label": type,
      width: "100%",
      height: "155"
    });

    svg.style.cssText =
      "color:var(--primary,#9772ed);" +
      "display:block;" +
      "max-width:300px;" +
      "margin:auto;";

    if (
      type === "Mesh" ||
      type === "Star" ||
      type === "Ring"
    ) {
      let nodes;

      if (type === "Mesh") {
        nodes = [
          [55, 35],
          [205, 35],
          [55, 118],
          [205, 118]
        ];

        nodes.forEach(([x, y], i) => {
          nodes.slice(i + 1).forEach(
            ([a, b]) => {
              drawLine(
                svg,
                x,
                y,
                a,
                b
              );
            }
          );
        });
      } else if (type === "Star") {
        nodes = [
          [130, 23],
          [208, 77],
          [130, 130],
          [52, 77]
        ];

        nodes.forEach(([x, y]) => {
          drawLine(
            svg,
            130,
            77,
            x,
            y
          );
        });

        drawNode(
          svg,
          130,
          77,
          "C"
        );
      } else {
        nodes = Array.from(
          { length: 6 },
          (_, i) => {
            const angle =
              -Math.PI / 2 +
              i * Math.PI / 3;

            return [
              130 +
                80 * Math.cos(angle),
              77 +
                54 * Math.sin(angle)
            ];
          }
        );

        nodes.forEach(([x, y], i) => {
          const [a, b] =
            nodes[(i + 1) % nodes.length];

          drawLine(
            svg,
            x,
            y,
            a,
            b
          );
        });
      }

      nodes.forEach(([x, y], i) => {
        drawNode(
          svg,
          x,
          y,
          String(i + 1)
        );
      });
    } else if (
      type === "Bus" ||
      type === "Multipoint"
    ) {
      drawLine(
        svg,
        22,
        116,
        238,
        116
      );

      [48, 103, 158, 213].forEach(
        (x, i) => {
          drawLine(
            svg,
            x,
            57,
            x,
            116
          );

          drawNode(
            svg,
            x,
            40,
            String(i + 1)
          );
        }
      );
    } else if (
      type === "Point-to-Point"
    ) {
      drawLine(
        svg,
        75,
        77,
        185,
        77
      );

      drawNode(svg, 55, 77, "A");
      drawNode(svg, 205, 77, "B");
    } else {
      drawNode(svg, 38, 77, "A");
      drawNode(svg, 222, 77, "B");

      if (type === "Simplex") {
        drawLine(
          svg,
          58,
          77,
          201,
          77,
          true
        );
      } else {
        drawLine(
          svg,
          58,
          61,
          201,
          61,
          true
        );

        drawLine(
          svg,
          202,
          95,
          58,
          95,
          true
        );

        if (type === "Half-Duplex") {
          svg.appendChild(
            svgTag(
              "text",
              {
                x: 130,
                y: 128,
                fill:
                  "var(--text-secondary,#aaa)",
                "text-anchor": "middle",
                "font-size": 11
              },
              "One direction at a time"
            )
          );
        }
      }
    }

    return svg;
  }

  /* Diagrams per section */

  const diagramGroups = {
    "Data Flow": [
      [
        "Simplex",
        "اتجاه واحد"
      ],
      [
        "Half-Duplex",
        "الاتجاهين بالتبادل"
      ],
      [
        "Full-Duplex",
        "الاتجاهين في نفس الوقت"
      ]
    ],

    "Types of Connections": [
      [
        "Point-to-Point",
        "وصلة مخصصة لجهازين"
      ],
      [
        "Multipoint",
        "عدة أجهزة على نفس الوصلة"
      ]
    ],

    "Network Topologies": [
      [
        "Mesh",
        "كل جهاز متصل بباقي الأجهزة"
      ],
      [
        "Star",
        "وصلة لكل جهاز مع المركز"
      ],
      [
        "Bus",
        "خط رئيسي مشترك"
      ],
      [
        "Ring",
        "الأجهزة متصلة في حلقة"
      ]
    ]
  };

  function renderDiagrams(items) {
    const section = make(
      "section",
      "",
      "lesson-section"
    );

    section.style.cssText =
      "width:100%;" +
      "min-width:0;" +
      "margin:10px 0 16px;";

    const grid = make("div");

    grid.style.cssText =
      "display:grid;" +
      "grid-template-columns:" +
      "repeat(auto-fit," +
      "minmax(min(100%,205px),1fr));" +
      "gap:12px;";

    items.forEach(
      ([name, description]) => {
        const card = make("figure");

        card.style.cssText =
          "margin:0;" +
          "padding:14px 10px;" +
          "border:1px solid var(--border);" +
          "border-radius:16px;" +
          "background:var(--surface-secondary);" +
          "display:flex;" +
          "flex-direction:column;" +
          "align-items:center;" +
          "gap:8px;";

        const title = make(
          "strong",
          name
        );

        title.style.color =
          "var(--primary)";

        const caption = make(
          "figcaption",
          description
        );

        caption.style.cssText =
          "text-align:center;" +
          "color:var(--text-secondary);" +
          "font-size:.88rem;" +
          "line-height:1.6;";

        card.append(
          title,
          drawDiagram(name),
          caption
        );

        grid.appendChild(card);
      }
    );

    section.appendChild(grid);

    return section;
  }

  /* =========================================
     9. Quiz System
     ========================================= */

  function renderQuiz(quiz) {
    const container = byId("lesson-quiz");
    const questionsBox = byId("quiz-questions");
    const result = byId("quiz-result");
    const check = byId("check-quiz");

    container.hidden =
      !Array.isArray(quiz) ||
      quiz.length === 0;

    questionsBox.replaceChildren();
    result.textContent = "";

    if (container.hidden) return;

    quiz.forEach((question, index) => {
      const box = make(
        "div",
        "",
        "quiz-question"
      );

      box.appendChild(
        make(
          "h3",
          `${index + 1}. ${question.question}`
        )
      );

      const options = make(
        "div",
        "",
        "quiz-options"
      );

      (question.options || []).forEach(
        (answer, j) => {
          const label = make(
            "label",
            "",
            "quiz-option"
          );

          const input = make("input");

          input.type = "radio";
          input.name = "question-" + index;
          input.value = String(j);

          label.append(
            input,
            make("span", answer)
          );

          options.appendChild(label);
        }
      );

      const feedback = make(
        "p",
        "",
        "quiz-feedback"
      );

      feedback.id =
        "feedback-" + index;

      feedback.setAttribute(
        "aria-live",
        "polite"
      );

      box.append(
        options,
        feedback
      );

      questionsBox.appendChild(box);
    });

    check.onclick = () => {
      let score = 0;
      let unanswered = 0;

      quiz.forEach((q, i) => {
        const selected =
          questionsBox.querySelector(
            `input[name="question-${i}"]:checked`
          );

        const feedback = byId(
          "feedback-" + i
        );

        feedback.className =
          "quiz-feedback";

        if (!selected) {
          unanswered++;

          feedback.textContent =
            "اختاري إجابة الأول.";

          return;
        }

        if (
          Number(selected.value) ===
          q.correctIndex
        ) {
          score++;

          feedback.classList.add(
            "correct"
          );

          feedback.textContent =
            "✓ صح! " +
            (q.explanation || "");
        } else {
          feedback.classList.add(
            "incorrect"
          );

          feedback.textContent =
            "✗ الإجابة الصحيحة: " +
            q.options[q.correctIndex] +
            ". " +
            (q.explanation || "");
        }
      });

      if (unanswered) {
        result.textContent =
          `فاضل ${unanswered} سؤال من غير إجابة.`;

        return;
      }

      const pct = Math.round(
        score * 100 / quiz.length
      );

      result.textContent =
        `نتيجتك: ${score} / ${quiz.length} (${pct}%)`;

      const saved = app.write(
        "quiz-" +
          courseId +
          "-" +
          lessonId,
        {
          score,
          total: quiz.length,
          percent: pct,
          completedAt:
            new Date().toISOString()
        }
      );

      if (!saved) {
        result.textContent +=
          " — تعذر حفظ النتيجة.";
      }
    };
  }

  /* =========================================
     10. Sidebar
     ========================================= */

  function renderSidebar(curriculum) {
    const sidebar = byId(
      "lesson-sidebar-links"
    );

    const chapter = curriculum.chapters.find(
      (item) =>
        item.lessons.some(
          (lesson) =>
            lesson.id === lessonId
        )
    );

    if (!chapter) return;

    sidebar.replaceChildren();

    const asideHeading = sidebar
      .closest("aside")
      ?.querySelector("h2");

    if (asideHeading) {
      asideHeading.textContent =
        "دروس الفصل الحالي";
    }

    const current = make(
      "div",
      "",
      "sidebar-current"
    );

    const card = make(
      "div",
      "",
      "sidebar-current-title"
    );

    card.appendChild(
      make(
        "span",
        "بتذاكري دلوقتي",
        "sidebar-eyebrow"
      )
    );

    const strong = make("strong");
    strong.appendChild(
      bdi(chapter.title)
    );

    card.appendChild(strong);
    current.appendChild(card);

    const links = make(
      "div",
      "",
      "sidebar-links"
    );

    chapter.lessons.forEach(
      (lesson) => {
        if (
          lesson.available !== true
        ) {
          const locked = make(
            "span",
            "",
            "locked"
          );

          locked.append(
            bdi(lesson.title),
            make("small", "قريبًا")
          );

          links.appendChild(locked);
          return;
        }

        const link = make(
          "a",
          "",
          "sidebar-lesson-link"
        );

        link.href = lessonURL(
          courseId,
          lesson.id
        );

        link.appendChild(
          bdi(lesson.title)
        );

        if (
          isCompleted(
            courseId,
            lesson.id
          )
        ) {
          link.classList.add(
            "completed"
          );

          const mark = make(
            "span",
            "✓",
            "sidebar-check"
          );

          mark.setAttribute(
            "aria-label",
            "مكتمل"
          );

          link.appendChild(mark);
        }

        if (
          lesson.id === lessonId
        ) {
          link.classList.add(
            "active"
          );

          link.setAttribute(
            "aria-current",
            "page"
          );
        }

        links.appendChild(link);
      }
    );

    current.appendChild(links);
    sidebar.appendChild(current);

    /* Other chapters */

    const others =
      curriculum.chapters.filter(
        (item) =>
          item.id !== chapter.id
      );

    if (others.length) {
      const details = make(
        "details",
        "",
        "sidebar-other"
      );

      details.appendChild(
        make(
          "summary",
          "الانتقال لفصل آخر"
        )
      );

      const list = make(
        "div",
        "",
        "sidebar-other-links"
      );

      others.forEach((other) => {
        const first =
          other.lessons.find(
            (item) =>
              item.available === true
          );

        if (first) {
          const link = make("a");

          link.href = lessonURL(
            courseId,
            first.id
          );

          link.appendChild(
            bdi(other.title)
          );

          list.appendChild(link);
        } else {
          const locked = make(
            "span",
            "",
            "locked"
          );

          locked.append(
            bdi(other.title),
            make("small", "قريبًا")
          );

          list.appendChild(locked);
        }
      });

      details.appendChild(list);
      sidebar.appendChild(details);
    }

    const back = make(
      "a",
      "← الرجوع لفهرس المنهج",
      "sidebar-back"
    );

    back.href = courseURL(courseId);
    sidebar.appendChild(back);
  }

  /* =========================================
     11. Previous / Next Lesson
     ========================================= */

  function renderNavigation(curriculum) {
    const container = byId(
      "lesson-navigation"
    );

    const lessons =
      availableLessons(curriculum);

    const index = lessons.findIndex(
      (item) =>
        item.id === lessonId
    );

    container.replaceChildren();

    if (index > 0) {
      const prev = make(
        "a",
        "→ الدرس السابق",
        "btn secondary"
      );

      prev.href = lessonURL(
        courseId,
        lessons[index - 1].id
      );

      container.appendChild(prev);
    }

    if (
      index >= 0 &&
      index < lessons.length - 1
    ) {
      const next = make(
        "a",
        "الدرس التالي ←",
        "btn"
      );

      next.href = lessonURL(
        courseId,
        lessons[index + 1].id
      );

      container.appendChild(next);
    }
  }

  /* =========================================
     12. Lesson Page
     ========================================= */

  async function renderLesson(
    course,
    curriculum,
    base
  ) {
    const { lesson, meta } =
      await loadLesson(
        curriculum,
        base
      );

    const title =
      lesson.title || meta.title;

    document.title =
      title + " | TechAtlas";

    const courseLink = byId(
      "lesson-course-link"
    );

    courseLink.textContent =
      course.title;

    courseLink.href =
      courseURL(courseId);

    byId("breadcrumb-lesson").textContent =
      title;

    byId("lesson-title").textContent =
      title;

    byId("lesson-chapter").textContent =
      meta.chapterTitle;

    byId("lesson-introduction").textContent =
      lesson.introduction || "";

    /* Render lesson content */

    const body = byId("lesson-body");
    body.replaceChildren();

    const showDiagrams =
      courseId === "data-communication" &&
      lessonId === "lec-1";

    let lastHeading = "";

    (lesson.blocks || []).forEach(
      (block) => {
        const node = renderBlock(block);

        if (!node) return;

        body.appendChild(node);

        if (
          block.type === "heading"
        ) {
          lastHeading =
            (block.text || "").trim();
        } else if (
          showDiagrams &&
          block.type === "table" &&
          diagramGroups[lastHeading]
        ) {
          body.appendChild(
            renderDiagrams(
              diagramGroups[lastHeading]
            )
          );

          lastHeading = "";
        }
      }
    );

    renderSidebar(curriculum);
    renderNavigation(curriculum);
    renderQuiz(lesson.quiz || []);

    /* Completion button */

    const complete = byId(
      "complete-lesson"
    );

    const message = byId(
      "completion-message"
    );

    function updateCompletion() {
      const done = isCompleted(
        courseId,
        lessonId
      );

      complete.textContent = done
        ? "✓ الدرس مكتمل"
        : "✓ خلصت الدرس";

      complete.disabled = done;

      message.textContent = done
        ? "أحسنت! الدرس محفوظ ضمن الدروس المكتملة."
        : "";
    }

    complete.addEventListener(
      "click",
      () => {
        const list = new Set(
          completed(courseId)
        );

        list.add(lessonId);

        if (
          !app.write(
            "progress-" + courseId,
            [...list]
          )
        ) {
          message.textContent =
            "تعذر حفظ التقدم على الجهاز.";

          return;
        }

        updateCompletion();
        renderSidebar(curriculum);
      }
    );

    updateCompletion();

    byId("back-to-course").href =
      courseURL(courseId);

    byId("lesson-layout").hidden = false;

    hideMessage();
  }

  /* =========================================
     13. Initialize
     ========================================= */

  try {
    const {
      course,
      curriculum,
      base
    } = await loadCourse();

    if (page === "curriculum") {
      renderCurriculum(
        course,
        curriculum
      );

      window.addEventListener(
        "pageshow",
        (event) => {
          if (event.persisted) {
            renderCurriculum(
              course,
              curriculum
            );
          }
        }
      );
    } else if (page === "lesson") {
      await renderLesson(
        course,
        curriculum,
        base
      );
    } else {
      throw new Error(
        "Unknown page type"
      );
    }
  } catch (error) {
    console.error(
      "TechAtlas Learning Error:",
      error
    );

    showError(
      "حصلت مشكلة في تحميل المحتوى. " +
      "راجعي مسارات JSON وشغلي Live Server."
    );
  }
})();
