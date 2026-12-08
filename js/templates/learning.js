
/* =========================================
   TechAtlas — Shared Learning System
   Founder: Mariam Said Hanafy
   ========================================= */

(async () => {
  "use strict";

  const app = window.TechAtlas;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(window.location.search);

  const courseId = params.get("course");
  const lessonId = params.get("lesson");

  const messageBox =
    document.getElementById("learning-message");

  if (!app || !messageBox) {
    console.error(
      "TechAtlas: global script or learning elements missing."
    );
    return;
  }

  /* =========================================
     1. General helpers
     ========================================= */

  const byId = (id) => document.getElementById(id);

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

  function make(tag, text = "", className = "") {
    const node = document.createElement(tag);

    if (text !== "") {
      node.textContent = String(text);
    }

    if (className) {
      node.className = className;
    }

    return node;
  }

  function labeledText(text) {
    const bdi = make("bdi", text);

    bdi.dir = /[A-Za-z]/.test(text)
      ? "ltr"
      : "auto";

    return bdi;
  }

  function showError(text) {
    messageBox.hidden = false;
    messageBox.classList.add("error");
    messageBox.textContent = text;
  }

  function hideMessage() {
    messageBox.hidden = true;
  }

  /* =========================================
     2. Progress system
     ========================================= */

  function getCompleted(id) {
    const data = app.read("progress-" + id, []);

    return Array.isArray(data)
      ? data.filter(validId)
      : [];
  }

  function isCompleted(id, lesson) {
    return getCompleted(id).includes(lesson);
  }

  function completeLesson(id, lesson) {
    const list = new Set(getCompleted(id));

    list.add(lesson);

    return app.write(
      "progress-" + id,
      [...list]
    );
  }

  function allLessons(curriculum) {
    return curriculum.chapters.flatMap(
      (chapter) =>
        chapter.lessons.map((lesson) => ({
          ...lesson,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          chapterFile: chapter.file
        }))
    );
  }

  function availableLessons(curriculum) {
    return allLessons(curriculum).filter(
      (lesson) => lesson.available === true
    );
  }

  /* =========================================
     3. Load course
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
     4. Load selected lesson
     ========================================= */

  async function loadLesson(curriculum, base) {
    if (!validId(lessonId)) {
      throw new Error("Invalid lesson ID");
    }

    const meta = allLessons(curriculum).find(
      (lesson) =>
        lesson.id === lessonId &&
        lesson.available === true
    );

    if (!meta) {
      throw new Error("Lesson is unavailable");
    }

    let data;

    if (meta.chapterFile) {
      if (
        typeof meta.chapterFile !== "string" ||
        !/^chapters\/[a-zA-Z0-9_-]+\.json$/.test(
          meta.chapterFile
        )
      ) {
        throw new Error("Invalid chapter file");
      }

      data = await app.loadJSON(
        base + meta.chapterFile
      );
    } else {
      // Support old courses temporarily
      data = await app.loadJSON(
        base + "lessons.json"
      );
    }

    const lesson = Array.isArray(data.lessons)
      ? data.lessons.find(
          (item) => item.id === lessonId
        )
      : data.lessons?.[lessonId];

    if (!lesson || typeof lesson !== "object") {
      throw new Error("Lesson content missing");
    }

    return {
      lesson,
      meta
    };
  }

  /* =========================================
     5. Curriculum page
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

    const metaBox = byId("course-meta");
    metaBox.replaceChildren();

    [
      curriculum.level,
      curriculum.language,
      course.track
    ]
      .filter(Boolean)
      .forEach((item) => {
        metaBox.appendChild(
          make("span", item)
        );
      });

    const objectives =
      byId("course-objectives");

    objectives.replaceChildren();

    (curriculum.objectives || []).forEach(
      (item) => {
        objectives.appendChild(
          make("li", item)
        );
      }
    );

    const reference =
      byId("course-reference");

    reference.hidden =
      !curriculum.reference;

    reference.textContent =
      curriculum.reference
        ? "المرجع: " + curriculum.reference
        : "";

    /* Progress */

    const total = allLessons(curriculum);

    const published =
      availableLessons(curriculum);

    const completed =
      getCompleted(courseId);

    const count = published.filter(
      (item) => completed.includes(item.id)
    ).length;

    const percent = total.length
      ? Math.round(
          (100 * count) / total.length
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
      count +
      " من " +
      total.length +
      " دروس مكتملة — المتاح الآن: " +
      published.length;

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

        if (chapterIndex === 0) {
          details.open = true;
        }

        const summary = make("summary");

        const title = make(
          "div",
          "",
          "chapter-title"
        );

        const name = make("strong");

        name.appendChild(
          labeledText(chapter.title)
        );

        title.append(
          name,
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
            const published =
              lesson.available === true;

            const finished =
              published &&
              completed.includes(lesson.id);

            const item = make(
              "div",
              "",
              "lesson-item"
            );

            if (finished) {
              item.classList.add("completed");
            }

            if (!published) {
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
                String(index + 1).padStart(
                  2,
                  "0"
                )
              )
            );

            const strong = make("strong");

            strong.appendChild(
              labeledText(lesson.title)
            );

            label.appendChild(strong);
            item.appendChild(label);

            if (published) {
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
     6. Lesson content renderer
     ========================================= */

  function renderBlock(block) {
    if (
      !block ||
      typeof block !== "object"
    ) {
      return null;
    }

    const section = make(
      "section",
      "",
      "lesson-section"
    );

    switch (block.type) {
      
      case "heading": {
        const heading = make("h2", block.text || "");

        heading.setAttribute("dir", "auto");

        section.appendChild(heading);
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
            (block.warning
              ? " warning"
              : "")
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

        const head = make("thead");
        const headerRow = make("tr");

        (block.headers || []).forEach(
          (text) => {
            const th = make("th", text);
            th.scope = "col";
            headerRow.appendChild(th);
          }
        );

        head.appendChild(headerRow);

        const body = make("tbody");

        (block.rows || []).forEach(
          (values) => {
            const row = make("tr");

            values.forEach((text) => {
              row.appendChild(
                make("td", text)
              );
            });

            body.appendChild(row);
          }
        );

        table.append(head, body);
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
     7. Quiz system
     ========================================= */

  function renderQuiz(quiz) {
    const container = byId("lesson-quiz");
    const questionsBox =
      byId("quiz-questions");

    const result = byId("quiz-result");
    const check = byId("check-quiz");

    container.hidden =
      !Array.isArray(quiz) ||
      quiz.length === 0;

    questionsBox.replaceChildren();
    result.textContent = "";

    if (container.hidden) {
      return;
    }

    quiz.forEach((question, index) => {
      const box = make(
        "div",
        "",
        "quiz-question"
      );

      box.appendChild(
        make(
          "h3",
          (index + 1) +
            ". " +
            question.question
        )
      );

      const options = make(
        "div",
        "",
        "quiz-options"
      );

      (question.options || []).forEach(
        (answer, answerIndex) => {
          const label = make(
            "label",
            "",
            "quiz-option"
          );

          const input = make("input");
          input.type = "radio";

          input.name =
            "question-" + index;

          input.value =
            String(answerIndex);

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

      box.append(options, feedback);
      questionsBox.appendChild(box);
    });

    check.onclick = () => {
      let score = 0;
      let unanswered = 0;

      quiz.forEach(
        (question, index) => {
          const input =
            questionsBox.querySelector(
              'input[name="question-' +
                index +
                '"]:checked'
            );

          const feedback = byId(
            "feedback-" + index
          );

          feedback.className =
            "quiz-feedback";

          if (!input) {
            unanswered++;

            feedback.textContent =
              "اختاري إجابة الأول.";

            return;
          }

          if (
            Number(input.value) ===
            question.correctIndex
          ) {
            score++;

            feedback.classList.add(
              "correct"
            );

            feedback.textContent =
              "✓ صح! " +
              (question.explanation || "");
          } else {
            feedback.classList.add(
              "incorrect"
            );

            feedback.textContent =
              "✗ الإجابة الصحيحة: " +
              question.options[
                question.correctIndex
              ] +
              ". " +
              (question.explanation || "");
          }
        }
      );

      if (unanswered) {
        result.textContent =
          "فاضل " +
          unanswered +
          " سؤال من غير إجابة.";

        return;
      }

      const percent = Math.round(
        (100 * score) / quiz.length
      );

      result.textContent =
        "نتيجتك: " +
        score +
        " / " +
        quiz.length +
        " (" +
        percent +
        "%)";

      const saved = app.write(
        "quiz-" +
          courseId +
          "-" +
          lessonId,
        {
          score,
          total: quiz.length,
          percent,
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
     8. Contextual sidebar
     ========================================= */

  function renderSidebar(curriculum) {
    const sidebar = byId(
      "lesson-sidebar-links"
    );

    /* Find current chapter */
    const chapter =
      curriculum.chapters.find(
        (item) =>
          item.lessons.some(
            (lesson) =>
              lesson.id === lessonId
          )
      );

    if (!chapter) {
      return;
    }

    sidebar.replaceChildren();

    const asideTitle =
      sidebar
        .closest("aside")
        ?.querySelector("h2");

    if (asideTitle) {
      asideTitle.textContent =
        "دروس الفصل الحالي";
    }

    /* Current chapter title */
    const current = make(
      "div",
      "",
      "sidebar-current"
    );

    const currentTitle = make(
      "div",
      "",
      "sidebar-current-title"
    );

    currentTitle.appendChild(
      make(
        "span",
        "بتذاكري دلوقتي",
        "sidebar-eyebrow"
      )
    );

    const heading = make("strong");

    heading.appendChild(
      labeledText(chapter.title)
    );

    currentTitle.appendChild(heading);
    current.appendChild(currentTitle);

    /* Only lessons of current chapter */
    const links = make(
      "div",
      "",
      "sidebar-links"
    );

    chapter.lessons.forEach((lesson) => {
      if (lesson.available !== true) {
        const locked = make(
          "span",
          "",
          "locked"
        );

        locked.append(
          labeledText(lesson.title),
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
        labeledText(lesson.title)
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

      if (lesson.id === lessonId) {
        link.classList.add("active");

        link.setAttribute(
          "aria-current",
          "page"
        );
      }

      links.appendChild(link);
    });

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
            (lesson) =>
              lesson.available === true
          );

        if (first) {
          const link = make("a");

          link.href = lessonURL(
            courseId,
            first.id
          );

          link.appendChild(
            labeledText(other.title)
          );

          list.appendChild(link);
        } else {
          const locked = make(
            "span",
            "",
            "locked"
          );

          locked.append(
            labeledText(other.title),
            make("small", "قريبًا")
          );

          list.appendChild(locked);
        }
      });

      details.appendChild(list);
      sidebar.appendChild(details);
    }

    /* Back to curriculum */
    const back = make(
      "a",
      "← الرجوع لفهرس المنهج",
      "sidebar-back"
    );

    back.href = courseURL(courseId);

    sidebar.appendChild(back);
  }

  /* =========================================
     9. Previous / Next lesson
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
     10. Lesson page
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

    /* Explanation */
    const lessonBody =
      byId("lesson-body");

    lessonBody.replaceChildren();

    (lesson.blocks || []).forEach(
      (block) => {
        const node = renderBlock(block);

        if (node) {
          lessonBody.appendChild(node);
        }
      }
    );

    renderSidebar(curriculum);
    renderNavigation(curriculum);
    renderQuiz(lesson.quiz || []);

    /* Completion */
    const completeButton = byId(
      "complete-lesson"
    );

    const completionMessage = byId(
      "completion-message"
    );

    function updateCompletion() {
      const done = isCompleted(
        courseId,
        lessonId
      );

      completeButton.textContent =
        done
          ? "✓ الدرس مكتمل"
          : "✓ خلصت الدرس";

      completeButton.disabled = done;

      completionMessage.textContent =
        done
          ? "أحسنت! الدرس محفوظ ضمن الدروس المكتملة."
          : "";
    }

    completeButton.addEventListener(
      "click",
      () => {
        const saved = completeLesson(
          courseId,
          lessonId
        );

        if (!saved) {
          completionMessage.textContent =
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
     11. Initialize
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
