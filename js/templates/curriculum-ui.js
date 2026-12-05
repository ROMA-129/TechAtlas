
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

  function splitTitle(text) {
    const match = text.match(
      /^\s*(\d+(?:\.\d+)+)\s*[—–-]?\s*(.+)$/
    );

    return match
      ? {
          number: match[1],
          title: match[2].trim()
        }
      : {
          number: "",
          title: text.trim()
        };
  }

  function makeLessonRow(oldRow, index, completed, visited) {
    const oldLink = oldRow.querySelector("a[href]");

    const oldTitle = oldRow.querySelector(
      ".lesson-item-title strong"
    );

    const rawTitle = oldTitle
      ? oldTitle.textContent.trim()
      : "درس بدون عنوان";

    const { number, title } = splitTitle(rawTitle);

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

    const copy = element("span", "atlas-lesson-copy");
    const heading = element("strong", "atlas-lesson-name");
    const bidi = element("bdi", "", title);

    bidi.dir = "auto";
    heading.appendChild(bidi);

    const meta = element("span", "atlas-lesson-meta");

    if (number) {
      const count = element(
        "bdi",
        "atlas-lesson-number",
        number
      );

      count.dir = "ltr";
      meta.appendChild(count);

      meta.appendChild(
        element("span", "atlas-meta-dot", "·")
      );
    } else {
      meta.appendChild(
        element(
          "span",
          "atlas-lesson-number",
          `درس ${index + 1}`
        )
      );

      meta.appendChild(
        element("span", "atlas-meta-dot", "·")
      );
    }

    meta.appendChild(element("span", "", state));
    copy.append(heading, meta);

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

  function improveChapter(details, chapterIndex, completed, visited) {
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
      ...list.querySelectorAll(":scope > .lesson-item")
    ];

    const total = oldRows.length;

    const done = oldRows.filter(
      (row) => row.classList.contains("completed")
    ).length;

    const percentage = total
      ? Math.round((done / total) * 100)
      : 0;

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

    content.append(chapterTitle, caption, track);
    heading.append(icon, content);

    const chevron = element(
      "span",
      "atlas-chapter-chevron",
      "⌄"
    );

    chevron.setAttribute("aria-hidden", "true");

    summary.classList.add("atlas-chapter-summary");
    summary.replaceChildren(heading, chevron);

    const rows = document.createDocumentFragment();

    oldRows.forEach((oldRow, i) => {
      rows.appendChild(
        makeLessonRow(oldRow, i, completed, visited)
      );
    });

    list.replaceChildren(rows);

    // Collapsed by default.
    details.open = false;

    details.dataset.atlasEnhanced = "true";
    details.dataset.chapterIndex = String(chapterIndex);
  }

  function improveCurriculum() {
    const chapters = document.getElementById(
      "chapter-list"
    );

    if (!chapters) return;

    const completed = new Set(
      getIds("progress-" + courseId)
    );

    const visited = new Set(
      getIds("visited-" + courseId)
    );

    [
      ...chapters.querySelectorAll(
        ":scope > details.chapter"
      )
    ].forEach((item, i) => {
      improveChapter(
        item,
        i,
        completed,
        visited
      );
    });
  }

  if (page === "curriculum") {
    const chapters = document.getElementById(
      "chapter-list"
    );

    if (!chapters) return;

    // learning.js loads and renders chapters asynchronously.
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

  if (page === "lesson" && validId(lessonId)) {
    const layout = document.getElementById(
      "lesson-layout"
    );

    if (!layout) return;

    const recordOpenedLesson = () => {
      // Only record successfully displayed lessons.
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
