
/* =========================================
   TechAtlas — Learning System
   Founder: Mariam Said Hanafy
   ========================================= */

(async () => {
  "use strict";

  const app = window.TechAtlas;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(window.location.search);

  const courseId = params.get("course");
  const lessonId = params.get("lesson");

  const messageBox = document.getElementById("learning-message");

  if (!app || !messageBox) {
    console.error("TechAtlas Learning: missing dependencies.");
    return;
  }

  /* =====================================
     1. GENERAL HELPERS
     ===================================== */

  function byId(id) {
    return document.getElementById(id);
  }

  function element(tag, text = "", className = "") {
    const node = document.createElement(tag);

    if (text !== "") {
      node.textContent = String(text);
    }

    if (className) {
      node.className = className;
    }

    return node;
  }

  function showError(text) {
    messageBox.hidden = false;
    messageBox.classList.add("error");
    messageBox.textContent = text;
  }

  function hideMessage() {
    messageBox.hidden = true;
  }

  function validId(value) {
    return typeof value === "string" &&
      /^[a-z0-9-]+$/.test(value);
  }

  function courseURL(id) {
    return "index.html?course=" +
      encodeURIComponent(id);
  }

  function lessonURL(course, lesson) {
    return (
      "lesson.html?course=" +
      encodeURIComponent(course) +
      "&lesson=" +
      encodeURIComponent(lesson)
    );
  }


  /* =====================================
     2. PROGRESS SYSTEM
     ===================================== */

  function getCompletedLessons(id) {
    const saved = app.read("progress-" + id, []);

    return Array.isArray(saved)
      ? saved.filter(validId)
      : [];
  }

  function isCompleted(id, lesson) {
    return getCompletedLessons(id).includes(lesson);
  }

  function completeLesson(id, lesson) {
    const completed = new Set(
      getCompletedLessons(id)
    );

    completed.add(lesson);

    return app.write(
      "progress-" + id,
      [...completed]
    );
  }

  function getAllLessons(curriculum) {
    return curriculum.chapters.flatMap((chapter) =>
      chapter.lessons.map((lesson) => ({
        ...lesson,
        chapterTitle: chapter.title,
        chapterId: chapter.id,
        chapterFile: chapter.file
      }))
    );
  }

  function getAvailableLessons(curriculum) {
    return getAllLessons(curriculum).filter(
      (lesson) => lesson.available === true
    );
  }


  /* =====================================
     3. LOAD COURSE DATA
     ===================================== */

  async function loadCourse() {
    if (!validId(courseId)) {
      throw new Error("Invalid course ID");
    }

    const catalog = await app.loadJSON(
      "data/courses/catalog.json"
    );

    if (!Array.isArray(catalog.courses)) {
      throw new Error("Invalid course catalog");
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

    if (!Array.isArray(curriculum.chapters)) {
      throw new Error("Invalid curriculum data");
    }

    for (const chapter of curriculum.chapters) {
      if (!Array.isArray(chapter.lessons)) {
        throw new Error("Invalid chapter lessons");
      }
    }

    return {
      course,
      curriculum,
      base
    };
  }


  /* =====================================
     4. LOAD CHAPTER AND LESSON
     ===================================== */

  async function loadLesson(curriculum, base) {
    if (!validId(lessonId)) {
      throw new Error("Invalid lesson ID");
    }

    const lessonMeta = getAllLessons(curriculum).find(
      (item) =>
        item.id === lessonId &&
        item.available === true
    );

    if (!lessonMeta) {
      throw new Error("Lesson not available");
    }

    let chapterData;

    // New chapter-based system
    if (lessonMeta.chapterFile) {

      const chapterFile = lessonMeta.chapterFile;

      if (
        typeof chapterFile !== "string" ||
        !/^chapters\/[a-zA-Z0-9_-]+\.json$/.test(chapterFile)
      ) {
        throw new Error("Invalid chapter file path");
      }

      chapterData = await app.loadJSON(
        base + chapterFile
      );

    } else {

      // Temporary support for old courses
      chapterData = await app.loadJSON(
        base + "lessons.json"
      );

    }

    let lesson;

    if (Array.isArray(chapterData.lessons)) {

      lesson = chapterData.lessons.find(
        (item) => item.id === lessonId
      );

    } else if (
      chapterData.lessons &&
      typeof chapterData.lessons === "object"
    ) {

      lesson = chapterData.lessons[lessonId];

    }

    if (!lesson || typeof lesson !== "object") {
      throw new Error("Lesson content not found");
    }

    return {
      lesson,
      lessonMeta
    };
  }


  /* =====================================
     5. CURRICULUM PAGE
     ===================================== */

  function renderCurriculum(course, curriculum) {

    const content = byId("curriculum-content");
    const chapterList = byId("chapter-list");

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


    /* Course metadata */

    const metaBox = byId("course-meta");

    metaBox.replaceChildren();

    [
      curriculum.level,
      curriculum.language,
      curriculum.code,
      course.track
    ]
      .filter(Boolean)
      .forEach((value) => {
        metaBox.appendChild(
          element("span", value)
        );
      });


    /* Objectives */

    const objectivesBox = byId("course-objectives");

    objectivesBox.replaceChildren();

    (curriculum.objectives || []).forEach(
      (objective) => {
        objectivesBox.appendChild(
          element("li", objective)
        );
      }
    );


    /* Reference */

    const referenceBox = byId("course-reference");

    if (curriculum.reference) {

      referenceBox.hidden = false;

      referenceBox.textContent =
        "المرجع: " + curriculum.reference;

    } else {

      referenceBox.hidden = true;

    }


    /* Course progress */

    const allLessons = getAllLessons(curriculum);

    const availableLessons =
      getAvailableLessons(curriculum);

    const completed =
      getCompletedLessons(courseId);

    const completedCount =
      availableLessons.filter(
        (lesson) => completed.includes(lesson.id)
      ).length;

    const percent = allLessons.length
      ? Math.round(
          completedCount / allLessons.length * 100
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
      completedCount +
      " من " +
      allLessons.length +
      " دروس مكتملة — المتاح حاليًا: " +
      availableLessons.length;


    /* Chapters */

    chapterList.replaceChildren();

    curriculum.chapters.forEach(
      (chapter, chapterIndex) => {

        const details = element(
          "details",
          "",
          "panel chapter"
        );

        if (chapterIndex === 0) {
          details.open = true;
        }

        const summary = element("summary");

        const titleBox = element(
          "div",
          "",
          "chapter-title"
        );

        titleBox.appendChild(
          element("strong", chapter.title)
        );

        titleBox.appendChild(
          element(
            "small",
            chapter.lessons.length + " دروس"
          )
        );

        summary.appendChild(titleBox);
        details.appendChild(summary);

        const lessonList = element(
          "div",
          "",
          "lesson-list"
        );

        chapter.lessons.forEach(
          (lesson, index) => {

            const available =
              lesson.available === true;

            const finished =
              available &&
              completed.includes(lesson.id);

            const item = element(
              "div",
              "",
              "lesson-item"
            );

            if (finished) {
              item.classList.add("completed");
            }

            if (!available) {
              item.classList.add("unavailable");
            }

            const title = element(
              "div",
              "",
              "lesson-item-title"
            );

            title.appendChild(
              element(
                "span",
                String(index + 1).padStart(2, "0")
              )
            );

            title.appendChild(
              element("strong", lesson.title)
            );

            item.appendChild(title);

            if (available) {

              const link = element(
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
                element(
                  "span",
                  "قريبًا",
                  "lesson-state"
                )
              );

            }

            lessonList.appendChild(item);

          }
        );

        details.appendChild(lessonList);
        chapterList.appendChild(details);

      }
    );

    content.hidden = false;

    hideMessage();
  }


  /* =====================================
     6. LESSON CONTENT RENDERER
     ===================================== */

  function renderBlock(block) {

    if (!block || typeof block !== "object") {
      return null;
    }

    const section = element(
      "section",
      "",
      "lesson-section"
    );

    switch (block.type) {

      /* Heading */

      case "heading": {

        section.appendChild(
          element("h2", block.text || "")
        );

        break;
      }


      /* Paragraph */

      case "paragraph": {

        section.appendChild(
          element("p", block.text || "")
        );

        break;
      }


      /* Lists */

      case "list": {

        const list = element(
          block.ordered ? "ol" : "ul"
        );

        (block.items || []).forEach((item) => {

          list.appendChild(
            element("li", item)
          );

        });

        section.appendChild(list);

        break;
      }


      /* Notes */

      case "note": {

        const note = element(
          "div",
          "",
          "lesson-note" +
          (block.warning ? " warning" : "")
        );

        if (block.title) {

          note.appendChild(
            element("strong", block.title)
          );

        }

        note.appendChild(
          element("p", block.text || "")
        );

        section.appendChild(note);

        break;
      }


      /* Code */

      case "code": {

        const pre = element(
          "pre",
          "",
          "code-block"
        );

        const code = element(
          "code",
          block.code || ""
        );

        pre.appendChild(code);
        section.appendChild(pre);

        break;
      }


      /* Examples */

      case "example": {

        const box = element(
          "div",
          "",
          "example-box"
        );

        box.appendChild(
          element(
            "h3",
            block.title || "مثال"
          )
        );

        box.appendChild(
          element("p", block.text || "")
        );

        if (block.code) {

          const pre = element(
            "pre",
            "",
            "code-block"
          );

          pre.appendChild(
            element("code", block.code)
          );

          box.appendChild(pre);

        }

        section.appendChild(box);

        break;
      }


      /* Tables */

      case "table": {

        const wrapper = element(
          "div",
          "",
          "table-wrapper"
        );

        const table = element(
          "table",
          "",
          "lesson-table"
        );

        const thead = element("thead");
        const headerRow = element("tr");

        (block.headers || []).forEach(
          (header) => {

            const th = element("th", header);

            th.scope = "col";

            headerRow.appendChild(th);

          }
        );

        thead.appendChild(headerRow);

        const tbody = element("tbody");

        (block.rows || []).forEach((row) => {

          const tr = element("tr");

          row.forEach((value) => {

            tr.appendChild(
              element("td", value)
            );

          });

          tbody.appendChild(tr);

        });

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


  /* =====================================
     7. QUIZ SYSTEM
     ===================================== */

  function renderQuiz(quiz) {

    const container = byId("lesson-quiz");
    const questionsBox = byId("quiz-questions");
    const checkButton = byId("check-quiz");
    const resultBox = byId("quiz-result");

    if (!Array.isArray(quiz) || quiz.length === 0) {

      container.hidden = true;

      return;
    }

    container.hidden = false;

    questionsBox.replaceChildren();

    resultBox.textContent = "";

    quiz.forEach((question, questionIndex) => {

      const questionBox = element(
        "div",
        "",
        "quiz-question"
      );

      questionBox.appendChild(
        element(
          "h3",
          (questionIndex + 1) +
          ". " +
          question.question
        )
      );

      const optionsBox = element(
        "div",
        "",
        "quiz-options"
      );

      question.options.forEach(
        (option, optionIndex) => {

          const label = element(
            "label",
            "",
            "quiz-option"
          );

          const input =
            document.createElement("input");

          input.type = "radio";

          input.name =
            "question-" + questionIndex;

          input.value =
            String(optionIndex);

          label.append(
            input,
            element("span", option)
          );

          optionsBox.appendChild(label);

        }
      );

      const feedback = element(
        "p",
        "",
        "quiz-feedback"
      );

      feedback.id =
        "feedback-" + questionIndex;

      feedback.setAttribute(
        "aria-live",
        "polite"
      );

      questionBox.append(
        optionsBox,
        feedback
      );

      questionsBox.appendChild(questionBox);

    });


    /* Check answers */

    checkButton.onclick = () => {

      let score = 0;
      let unanswered = 0;

      quiz.forEach(
        (question, questionIndex) => {

          const selected =
            questionsBox.querySelector(
              'input[name="question-' +
              questionIndex +
              '"]:checked'
            );

          const feedback = byId(
            "feedback-" + questionIndex
          );

          feedback.className = "quiz-feedback";

          if (!selected) {

            unanswered++;

            feedback.textContent =
              "اختاري إجابة الأول.";

            return;
          }

          const correct =
            Number(selected.value) ===
            question.correctIndex;

          if (correct) {

            score++;

            feedback.classList.add("correct");

            feedback.textContent =
              "✓ إجابة صحيحة. " +
              (question.explanation || "");

          } else {

            feedback.classList.add("incorrect");

            feedback.textContent =
              "✗ إجابة غير صحيحة. " +
              "الإجابة الصحيحة: " +
              question.options[
                question.correctIndex
              ] +
              ". " +
              (question.explanation || "");

          }

        }
      );

      if (unanswered > 0) {

        resultBox.textContent =
          "لسه فيه " +
          unanswered +
          " سؤال محتاج إجابة.";

        return;
      }

      const percent = Math.round(
        score / quiz.length * 100
      );

      resultBox.textContent =
        "نتيجتك: " +
        score +
        " / " +
        quiz.length +
        " (" +
        percent +
        "%)";

      const saved = app.write(
        "quiz-" + courseId + "-" + lessonId,
        {
          score,
          total: quiz.length,
          percent,
          completedAt: new Date().toISOString()
        }
      );

      if (!saved) {
        resultBox.textContent +=
          " — تعذر حفظ النتيجة.";
      }

    };
  }


  /* =====================================
     8. LESSON SIDEBAR
     ===================================== */

  function renderSidebar(curriculum) {

    const sidebar = byId("lesson-sidebar-links");

    sidebar.replaceChildren();

    curriculum.chapters.forEach((chapter) => {

      sidebar.appendChild(
        element("strong", chapter.title)
      );

      chapter.lessons.forEach((lesson) => {

        if (lesson.available === true) {

          const finished = isCompleted(
            courseId,
            lesson.id
          );

          const link = element(
            "a",
            (finished ? "✓ " : "") +
            lesson.title
          );

          link.href = lessonURL(
            courseId,
            lesson.id
          );

          if (lesson.id === lessonId) {

            link.classList.add("active");

            link.setAttribute(
              "aria-current",
              "page"
            );

          }

          sidebar.appendChild(link);

        } else {

          sidebar.appendChild(
            element(
              "span",
              lesson.title + " — قريبًا",
              "locked"
            )
          );

        }

      });

    });
  }


  /* =====================================
     9. LESSON NAVIGATION
     ===================================== */

  function renderNavigation(curriculum) {

    const navigation = byId("lesson-navigation");

    navigation.replaceChildren();

    const lessons =
      getAvailableLessons(curriculum);

    const index = lessons.findIndex(
      (item) => item.id === lessonId
    );

    if (index > 0) {

      const previous = element(
        "a",
        "→ الدرس السابق",
        "btn secondary"
      );

      previous.href = lessonURL(
        courseId,
        lessons[index - 1].id
      );

      navigation.appendChild(previous);

    }

    if (
      index >= 0 &&
      index < lessons.length - 1
    ) {

      const next = element(
        "a",
        "الدرس التالي ←",
        "btn"
      );

      next.href = lessonURL(
        courseId,
        lessons[index + 1].id
      );

      navigation.appendChild(next);

    }
  }


  /* =====================================
     10. LESSON PAGE
     ===================================== */

  async function renderLesson(
    course,
    curriculum,
    base
  ) {

    const {
      lesson,
      lessonMeta
    } = await loadLesson(curriculum, base);

    const title =
      lesson.title || lessonMeta.title;

    document.title =
      title + " | TechAtlas";

    const courseLink = byId("lesson-course-link");

    courseLink.textContent = course.title;

    courseLink.href = courseURL(courseId);

    byId("breadcrumb-lesson").textContent =
      title;

    byId("lesson-title").textContent =
      title;

    byId("lesson-chapter").textContent =
      lessonMeta.chapterTitle;

    byId("lesson-introduction").textContent =
      lesson.introduction || "";


    /* Render explanation */

    const body = byId("lesson-body");

    body.replaceChildren();

    (lesson.blocks || []).forEach((block) => {

      const node = renderBlock(block);

      if (node) {
        body.appendChild(node);
      }

    });


    /* Render other components */

    renderSidebar(curriculum);

    renderNavigation(curriculum);

    renderQuiz(lesson.quiz || []);


    /* Lesson completion */

    const completeButton =
      byId("complete-lesson");

    const completionMessage =
      byId("completion-message");

    function updateCompletion() {

      if (isCompleted(courseId, lessonId)) {

        completeButton.textContent =
          "✓ الدرس مكتمل";

        completeButton.disabled = true;

        completionMessage.textContent =
          "أحسنت! الدرس محفوظ ضمن الدروس المكتملة.";

      } else {

        completeButton.textContent =
          "✓ خلصت الدرس";

        completeButton.disabled = false;

        completionMessage.textContent = "";

      }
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


  /* =====================================
     11. INITIALIZATION
     ===================================== */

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

      throw new Error("Unknown learning page");

    }

  } catch (error) {

    console.error(
      "TechAtlas Learning Error:",
      error
    );

    showError(
      "حصلت مشكلة في تحميل المحتوى. " +
      "اتأكدي من رابط الكورس وملفات JSON، " +
      "وشغلي الموقع باستخدام Live Server."
    );

  }

})();
