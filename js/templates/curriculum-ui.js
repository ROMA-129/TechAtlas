
/* TechAtlas — Curriculum UI Enhancement */

(() => {
  "use strict";

  const app = window.TechAtlas;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(window.location.search);
  const courseId = params.get("course");
  const lessonId = params.get("lesson");

  const validId = (value) =>
    typeof value === "string" &&
    /^[a-z0-9-]+$/.test(value);

  if (!app || !validId(courseId)) return;

  // TechAtlas.read/write already add the "techatlas-" prefix.

  function getIds(key) {
    const value = app.read(key, []);

    return Array.isArray(value)
      ? value.filter(validId)
      : [];
  }

  function rememberVisit(id) {
    if (!validId(id)) return;

    const key = "visited-" + courseId;
    const ids = new Set(getIds(key));

    if (!ids.has(id)) {
      ids.add(id);
      app.write(key, [...ids]);
    }
  }

  function element(tag, className = "", text = "") {
    const node = document.createElement(tag);

    if (className) node.className = className;
    if (text) node.textContent = text;

    return node;
  }

  // Expand lesson ranges:
  // 1.1–1.3 becomes 1.1 + 1.2 + 1.3

  function expandLessonNumbers(expression) {
    const groups = expression.split(/\s*\+\s*/);
    const numbers = [];

    groups.forEach((group) => {
      const range = group.match(
        /^(\d+)\.(\d+)\s*[–—-]\s*(\d+)\.(\d+)$/
      );

      if (range) {
        const chapterStart = Number(range[1]);
        const lessonStart = Number(range[2]);
        const chapterEnd = Number(range[3]);
        const lessonEnd = Number(range[4]);

        if (
          chapterStart === chapterEnd &&
          lessonEnd >= lessonStart &&
          lessonEnd - lessonStart <= 20
        ) {
          for (
            let i = lessonStart;
            i <= lessonEnd;
            i++
          ) {
            numbers.push(`${chapterStart}.${i}`);
          }
        } else {
          numbers.push(group.trim());
        }
      } else {
        numbers.push(group.trim());
      }
    });

    return [...new Set(numbers)];
  }

  // Supports:
  // 1.1 — Single lesson
  // 1.1–1.3 — Grouped lessons
  // 1.1 + 1.2 + 1.3 — Grouped lessons

  function splitTitle(text) {
    const match = text.match(
      /^\s*(?:(\d+)\s+lessons?\s+(?:combined|grouped)\s*:\s*)?((?:\d+\.\d+)(?:\s*(?:\+|–|—|-)\s*\d+\.\d+)*)\s*[—–-]\s*(.+)$/i
    );

    if (!match) {
      return {
        numbers: [],
        numberCount: 0,
        isCombined: false,
        title: text.trim()
      };
    }

    const numbers = expandLessonNumbers(match[2]);

    return {
      numbers,
      numberCount: numbers.length,
      isCombined: numbers.length > 1 || Boolean(match[1]),
      title: match[3].trim()
    };
  }

  function getCombinedLabel(count) {
    if (count === 2) {
      return "درسين مجمعين";
    }

    return `${count} دروس مجمعة`;
  }

  function makeLessonRow(oldRow, index, visited) {
    const oldLink = oldRow.querySelector("a[href]");

    const oldTitle = oldRow.querySelector(
      ".lesson-item-title strong"
    );

    const rawTitle = oldTitle
      ? oldTitle.textContent.trim()
      : "درس بدون عنوان";

    const {
      numbers,
      numberCount,
      isCombined,
      title
    } = splitTitle(rawTitle);

    const isLocked = !oldLink;

    const isDone =
      !isLocked &&
      oldRow.classList.contains("completed");

    const id = oldLink
      ? new URL(oldLink.href).searchParams.get("lesson")
      : null;

    const inProgress =
      !isDone &&
      !isLocked &&
      validId(id) &&
      visited.has(id);

    const state = isLocked
      ? "قريبًا"
      : isDone
        ? "مكتمل"
        : inProgress
          ? "قيد المذاكرة"
          : "لم يبدأ";

    const action = isDone
      ? "راجع الدرس"
      : inProgress
        ? "كمّل الدرس"
        : "ابدأ الدرس";

    const row = element(
      isLocked ? "div" : "a",
      "atlas-lesson-card"
    );

    if (isLocked) {
      row.classList.add("is-locked");
    } else {
      row.href = oldLink.href;

      if (isDone) {
        row.classList.add("is-completed");
      }

      if (inProgress) {
        row.classList.add("is-progress");
      }

      row.setAttribute(
        "aria-label",
        `${action}: ${rawTitle}`
      );

      row.addEventListener("click", () => {
        rememberVisit(id);
      });
    }

    // Status icon

    const symbol = element(
      "span",
      "atlas-lesson-icon",
      isLocked
        ? "🔒"
        : isDone
          ? "✓"
          : inProgress
            ? "◷"
            : "▶"
    );

    symbol.setAttribute("aria-hidden", "true");

    // Lesson title

    const copy = element("span", "atlas-lesson-copy");

    const heading = element(
      "strong",
      "atlas-lesson-name"
    );

    const bidi = element("", "", title);
    bidi.dir = "auto";

    heading.appendChild(bidi);

    // Lesson metadata

    const meta = element("span", "atlas-lesson-meta");

    if (numbers.length) {
      if (isCombined) {
        meta.appendChild(
          element(
            "span",
            "atlas-lesson-combined",
            getCombinedLabel(numberCount)
          )
        );

        meta.appendChild(
          element("span", "atlas-meta-dot", "·")
        );
      }

      const count = element(
        "bdi",
        "atlas-lesson-number",
        numbers.join(" + ")
      );

      count.dir = "ltr";

      meta.appendChild(count);
    } else {
      meta.appendChild(
        element(
          "span",
          "atlas-lesson-number",
          `درس ${index + 1}`
        )
      );
    }

    meta.appendChild(
      element("span", "atlas-meta-dot", "·")
    );

    meta.appendChild(
      element("span", "", state)
    );

    copy.append(heading, meta);

    // Action

    const end = element(
      "span",
      "atlas-lesson-action",
      isLocked ? "قريبًا" : action
    );

    if (!isLocked) {
      const arrow = element(
        "span",
        "atlas-action-arrow",
        "←"
      );

      arrow.setAttribute("aria-hidden", "true");
      end.appendChild(arrow);
    }

    row.append(symbol, copy, end);

    return row;
  }

  function improveChapter(
    details,
    chapterIndex,
    visited
  ) {
    if (details.dataset.atlasEnhanced === "true") {
      return;
    }

    const summary = details.querySelector(
      ":scope > summary"
    );

    const list = details.querySelector(
      ":scope > .lesson-list"
    );

    const originalName = summary?.querySelector(
      ".chapter-title strong"
    );

    if (!summary || !list || !originalName) {
      return;
    }

    const oldRows = [
      ...list.querySelectorAll(
        ":scope > .lesson-item"
      )
    ];

    const total = oldRows.length;

    const done = oldRows.filter(
      (row) => row.classList.contains("completed")
    ).length;

    const percentage = total
      ? Math.round((done / total) * 100)
      : 0;

    // Chapter heading

    const heading = element(
      "span",
      "atlas-chapter-heading"
    );

    const icon = element(
      "span",
      "atlas-chapter-icon",
      "▤"
    );

    icon.setAttribute("aria-hidden", "true");

    const content = element(
      "span",
      "atlas-chapter-info"
    );

    const chapterTitle = element(
      "strong",
      "atlas-chapter-name"
    );

    const name = element(
      "bdi",
      "",
      originalName.textContent.trim()
    );

    name.dir = "auto";

    chapterTitle.appendChild(name);

    const caption = element(
      "span",
      "atlas-chapter-caption",
      `${total} درس · ${done} مكتمل`
    );

    // Progress bar

    const track = element(
      "span",
      "atlas-chapter-progress"
    );

    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "تقدم الفصل");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");

    track.setAttribute(
      "aria-valuenow",
      String(percentage)
    );

    const fill = element(
      "span",
      "atlas-chapter-progress-fill"
    );

    fill.style.width = `${percentage}%`;

    track.appendChild(fill);

    content.append(
      chapterTitle,
      caption,
      track
    );

    heading.append(icon, content);

    const chevron = element(
      "span",
      "atlas-chapter-chevron",
      "⌄"
    );

    chevron.setAttribute("aria-hidden", "true");

    summary.classList.add("atlas-chapter-summary");

    summary.replaceChildren(
      heading,
      chevron
    );

    // Rebuild lesson rows

    const rows = document.createDocumentFragment();

    oldRows.forEach((oldRow, i) => {
      rows.appendChild(
        makeLessonRow(oldRow, i, visited)
      );
    });

    list.replaceChildren(rows);

    // Keep the first chapter open.

    details.open = chapterIndex === 0;

    details.dataset.atlasEnhanced = "true";
    details.dataset.chapterIndex = String(chapterIndex);
  }

  function improveCurriculum() {
    const chapters = document.getElementById(
      "chapter-list"
    );

    if (!chapters) return;

    const visited = new Set(
      getIds("visited-" + courseId)
    );

    [
      ...chapters.querySelectorAll(
        ":scope > details.chapter"
      )
    ].forEach((item, i) => {
      improveChapter(item, i, visited);
    });
  }

  // Curriculum page

  if (page === "curriculum") {
    const chapters = document.getElementById(
      "chapter-list"
    );

    if (!chapters) return;

    // learning.js renders chapters asynchronously.

    new MutationObserver(improveCurriculum).observe(
      chapters,
      {
        childList: true
      }
    );

    improveCurriculum();

    window.addEventListener(
      "pageshow",
      improveCurriculum
    );
  }

  // Lesson page

  if (page === "lesson" && validId(lessonId)) {
    const layout = document.getElementById(
      "lesson-layout"
    );

    if (!layout) return;

    const recordOpenedLesson = () => {
      if (!layout.hidden) {
        rememberVisit(lessonId);
      }
    };

    new MutationObserver(recordOpenedLesson).observe(
      layout,
      {
        attributes: true,
        attributeFilter: ["hidden"]
      }
    );

    recordOpenedLesson();
  }
})();
