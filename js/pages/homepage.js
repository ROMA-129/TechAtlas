
/* =========================================
   TechAtlas — Homepage JavaScript
   Hero Image + Dynamic Course Cards
   ========================================= */

(() => {
  "use strict";

  // ==============================
  // Hero Image
  // ==============================

  const assets = new URL(
    "../../assets/",
    document.currentScript.src
  );

  const heroCity =
    document.getElementById("hero-city");

  function updateHero() {
    if (!heroCity) return;

    const isDark =
      document.documentElement.dataset.theme === "dark";

    heroCity.src = new URL(
      isDark
        ? "images/hero-dark.webp"
        : "images/hero-light.webp",
      assets
    ).href;
  }

  document.addEventListener(
    "techatlas:themechange",
    updateHero
  );

  updateHero();


  // ==============================
  // Dynamic Homepage Courses
  // ==============================

  const courseGrid =
    document.getElementById("home-course-grid");

  const app = window.TechAtlas;

  if (!courseGrid || !app) return;

  function createCourseCard(course) {
    const card = document.createElement("article");
    card.className = "panel course-card";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent =
      course.track === "Academic Course"
        ? "Academic"
        : course.track || "Course";

    const title = document.createElement("h3");
    title.textContent = course.title;

    const description = document.createElement("p");
    description.textContent =
      course.description || "";

    const link = document.createElement("a");
    link.className = "btn secondary";
    link.textContent = "افتح المنهج";

    link.href =
      "courses/index.html?course=" +
      encodeURIComponent(course.id);

    card.append(
      tag,
      title,
      description,
      link
    );

    return card;
  }

  function showMessage(message) {
    const text = document.createElement("p");
    text.className = "muted";
    text.textContent = message;

    courseGrid.replaceChildren(text);
  }

  async function loadCourses() {
    try {
      const data = await app.loadJSON(
        "data/courses/catalog.json"
      );

      if (!Array.isArray(data.courses)) {
        throw new Error("Invalid course catalog");
      }

      const courses = data.courses.filter(
        course =>
          course &&
          typeof course.id === "string" &&
          course.id.trim() !== "" &&
          typeof course.title === "string" &&
          course.title.trim() !== ""
      );

      if (courses.length === 0) {
        showMessage("مفيش مناهج متاحة حاليًا.");
        return;
      }

      const fragment =
        document.createDocumentFragment();

      courses.forEach(course => {
        fragment.appendChild(
          createCourseCard(course)
        );
      });

      courseGrid.replaceChildren(fragment);

    } catch (error) {
      console.error(
        "Failed to load homepage courses:",
        error
      );

      showMessage("حصلت مشكلة في تحميل المناهج.");
    }
  }

  loadCourses();

})();
