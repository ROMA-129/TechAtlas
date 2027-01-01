
/* TechAtlas — Curriculum UI: stable chapter progress & lesson cards
   Replace the ENTIRE js/templates/curriculum-ui.js with this file.
   No other chapter, CSS, or learning.js changes needed.
*/
(() => {
  "use strict";

  const app = window.TechAtlas;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const courseId = params.get("course");
  const lessonId = params.get("lesson");
  const validId = id => typeof id === "string" && /^[a-z0-9-]+$/.test(id);

  if (!app || !validId(courseId)) return;

  function getIds(key) {
    const value = app.read(key, []);
    return Array.isArray(value) ? value.filter(validId) : [];
  }

  function rememberVisit(id) {
    if (!validId(id)) return;
    const key = "visited-" + courseId;
    const ids = new Set(getIds(key));
    if (ids.has(id)) return;
    ids.add(id);
    app.write(key, [...ids]);
  }

  function element(tag, className = "", content = "") {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content !== "") el.textContent = String(content);
    return el;
  }

  function expandLessonNumbers(input) {
    const numbers = [];
    input.split(/\s*\+\s*/).forEach(part => {
      const range = part.match(/^(\d+)\.(\d+)\s*[–—-]\s*(\d+)\.(\d+)$/);
      if (range &&
          Number(range[1]) === Number(range[3]) &&
          Number(range[4]) >= Number(range[2]) &&
          Number(range[4]) - Number(range[2]) <= 20) {
        for (let i = Number(range[2]); i <= Number(range[4]); i++) {
          numbers.push(range[1] + "." + i);
        }
      } else {
        numbers.push(part.trim());
      }
    });
    return [...new Set(numbers)];
  }

  function splitTitle(text) {
    const match = text.match(
      /^\s*(?:(\d+)\s+lessons?\s+(?:combined|grouped)\s*:\s*)?((?:\d+\.\d+)(?:\s*(?:\+|–|—|-)\s*\d+\.\d+)*)\s*[—–-]\s*(.+)$/i
    );
    if (!match) {
      return { numbers: [], count: 0, combined: false, title: text.trim() };
    }
    const numbers = expandLessonNumbers(match[2]);
    return {
      numbers,
      count: numbers.length,
      combined: numbers.length > 1 || Boolean(match[1]),
      title: match[3].trim()
    };
  }

  function status(done, started, locked) {
    if (locked) return { text: "قريبًا", action: "قريبًا", icon: "🔒" };
    if (done) return { text: "مكتمل", action: "راجع الدرس", icon: "✓" };
    if (started) return { text: "قيد المذاكرة", action: "كمّل الدرس", icon: "◷" };
    return { text: "لم يبدأ", action: "ابدأ الدرس", icon: "▶" };
  }

  function makeLessonRow(oldRow, index, doneIds, visitedIds) {
    const oldLink = oldRow.querySelector("a[href]");
    const rawTitle = oldRow.querySelector(".lesson-item-title strong")
      ?.textContent.trim() || "درس بدون عنوان";
    const metaInfo = splitTitle(rawTitle);
    const id = oldLink
      ? new URL(oldLink.href, location.href).searchParams.get("lesson")
      : null;
    const locked = !oldLink;
    const done = !locked && doneIds.has(id);
    const started = !locked && !done && visitedIds.has(id);
    const state = status(done, started, locked);

    const row = element(locked ? "div" : "a", "atlas-lesson-card");
    if (locked) row.classList.add("is-locked");
    else {
      row.href = oldLink.href;
      row.dataset.lessonId = id || "";
      row.classList.toggle("is-completed", done);
      row.classList.toggle("is-progress", started);
      row.setAttribute("aria-label", `${state.action}: ${rawTitle}`);
      row.addEventListener("click", () => rememberVisit(id));
    }

    const symbol = element("span", "atlas-lesson-icon", state.icon);
    symbol.setAttribute("aria-hidden", "true");

    const copy = element("span", "atlas-lesson-copy");
    const heading = element("strong", "atlas-lesson-name");

    // FIX: bdi is a valid HTML tag.
    const bidi = element("bdi", "", metaInfo.title);
    bidi.dir = "auto";
    heading.appendChild(bidi);

    const meta = element("span", "atlas-lesson-meta");
    if (metaInfo.numbers.length) {
      if (metaInfo.combined) {
        meta.appendChild(element(
          "span", "atlas-lesson-combined",
          metaInfo.count === 2 ? "درسين مجمعين" : `${metaInfo.count} دروس مجمعة`
        ));
        meta.appendChild(element("span", "atlas-meta-dot", "·"));
      }
      const number = element(
        "bdi", "atlas-lesson-number", metaInfo.numbers.join(" + ")
      );
      number.dir = "ltr";
      meta.appendChild(number);
    } else {
      meta.appendChild(element(
        "span", "atlas-lesson-number", `درس ${index + 1}`
      ));
    }
    meta.appendChild(element("span", "atlas-meta-dot", "·"));
    meta.appendChild(element("span", "atlas-lesson-state", state.text));
    copy.append(heading, meta);

    const action = element("span", "atlas-lesson-action", state.action);
    if (!locked) {
      const arrow = element("span", "atlas-action-arrow", "←");
      arrow.setAttribute("aria-hidden", "true");
      action.appendChild(arrow);
    }

    row.append(symbol, copy, action);
    return row;
  }

  function enhanceChapter(details, index, doneIds, visitedIds) {
    if (details.dataset.atlasEnhanced === "true") return;

    const summary = details.querySelector(":scope > summary");
    const list = details.querySelector(":scope > .lesson-list");
    const title = summary?.querySelector(".chapter-title strong");
    if (!summary || !list || !title) return;

    const oldRows = [
      ...list.querySelectorAll(":scope > .lesson-item")
    ];

    // Build all cards before changing the visible page.
    const fragment = document.createDocumentFragment();
    oldRows.forEach((old, i) => {
      fragment.appendChild(makeLessonRow(old, i, doneIds, visitedIds));
    });

    const heading = element("span", "atlas-chapter-heading");
    const icon = element("span", "atlas-chapter-icon", "▤");
    icon.setAttribute("aria-hidden", "true");

    const info = element("span", "atlas-chapter-info");
    const name = element("strong", "atlas-chapter-name");
    const bidi = element("bdi", "", title.textContent.trim());
    bidi.dir = "auto";
    name.appendChild(bidi);

    const caption = element("span", "atlas-chapter-caption");
    const track = element("span", "atlas-chapter-progress");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", "تقدم الفصل");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.appendChild(element("span", "atlas-chapter-progress-fill"));

    info.append(name, caption, track);
    heading.append(icon, info);

    const chevron = element("span", "atlas-chapter-chevron", "⌄");
    chevron.setAttribute("aria-hidden", "true");

    list.replaceChildren(fragment);
    summary.replaceChildren(heading, chevron);
    summary.classList.add("atlas-chapter-summary");
    details.dataset.atlasEnhanced = "true";
    details.dataset.chapterIndex = String(index);
    details.open = index === 0;
  }

  function refreshChapter(details, doneIds, visitedIds) {
    if (details.dataset.atlasEnhanced !== "true") return;

    const rows = [
      ...details.querySelectorAll(
        ":scope > .lesson-list > .atlas-lesson-card"
      )
    ];
    let completed = 0;

    for (const row of rows) {
      const id = row.dataset.lessonId || null;
      const locked = row.classList.contains("is-locked");
      const done = !locked && doneIds.has(id);
      const started = !locked && !done && visitedIds.has(id);
      const state = status(done, started, locked);
      if (done) completed++;

      row.classList.toggle("is-completed", done);
      row.classList.toggle("is-progress", started);

      const icon = row.querySelector(".atlas-lesson-icon");
      const label = row.querySelector(".atlas-lesson-state");
      const action = row.querySelector(".atlas-lesson-action");

      if (icon) icon.textContent = state.icon;
      if (label) label.textContent = state.text;

      // Preserve the arrow while changing the action text.
      if (action?.firstChild?.nodeType === 3) {
        action.firstChild.textContent = state.action;
      }

      if (!locked) {
        const name = row.querySelector(".atlas-lesson-name")
          ?.textContent || "";
        row.setAttribute("aria-label", `${state.action}: ${name}`);
      }
    }

    const total = rows.length;
    const percent = total ? Math.round(completed * 100 / total) : 0;
    const caption = details.querySelector(".atlas-chapter-caption");
    const track = details.querySelector(".atlas-chapter-progress");
    const fill = details.querySelector(".atlas-chapter-progress-fill");

    if (caption) caption.textContent = `${total} درس · ${completed} مكتمل`;
    if (track) track.setAttribute("aria-valuenow", String(percent));
    if (fill) fill.style.width = percent + "%";
  }

  function updateCurriculum() {
    const chapters = document.getElementById("chapter-list");
    if (!chapters) return;

    const completed = new Set(getIds("progress-" + courseId));
    const visited = new Set(getIds("visited-" + courseId));
    const entries = [
      ...chapters.querySelectorAll(":scope > details.chapter")
    ];

    entries.forEach((chapter, index) => {
      try {
        enhanceChapter(chapter, index, completed, visited);
        refreshChapter(chapter, completed, visited);
      } catch (error) {
        console.error("TechAtlas: Chapter UI error:", error);
      }
    });
  }

  if (page === "curriculum") {
    const chapters = document.getElementById("chapter-list");
    if (!chapters) return;

    // Observe only direct chapter additions.
    // Do NOT use subtree:true here.
    const observer = new MutationObserver(() => updateCurriculum());
    observer.observe(chapters, { childList: true });

    updateCurriculum();
    window.addEventListener("pageshow", updateCurriculum);
    window.addEventListener("focus", updateCurriculum);
  }

  if (page === "lesson" && validId(lessonId)) {
    const layout = document.getElementById("lesson-layout");
    if (!layout) return;

    const onOpen = () => {
      if (!layout.hidden) rememberVisit(lessonId);
    };

    new MutationObserver(onOpen).observe(layout, {
      attributes: true,
      attributeFilter: ["hidden"]
    });

    onOpen();
  }
})();
