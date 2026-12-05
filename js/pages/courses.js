
(async () => {
  "use strict";

  const app = window.TechAtlas;

  const grid = document.getElementById("course-grid");
  const search = document.getElementById("course-search");

  if (!app || !grid || !search) {
    console.error("Course library elements are missing.");
    return;
  }

  function createCourseCard(course) {
    const card = document.createElement("article");
    card.className = "panel library-card";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = course.track || "Academic Course";

    const title = document.createElement("h2");
    title.textContent = course.title;

    const description = document.createElement("p");
    description.textContent = course.description;

    const status = document.createElement("span");
    status.className = "library-status";
    status.textContent = course.status || "";

    const link = document.createElement("a");
    link.className = "btn";
    link.textContent = "افتح المنهج";

    link.href =
      "../courses/index.html?course=" +
      encodeURIComponent(course.id);

    card.append(tag, title, description, status, link);

    return card;
  }

  function showMessage(message) {
    const p = document.createElement("p");
    p.className = "panel search-message";
    p.textContent = message;

    grid.replaceChildren(p);
  }

  try {
    const data = await app.loadJSON(
      "data/courses/catalog.json"
    );

    if (!Array.isArray(data.courses)) {
      throw new Error("Invalid course catalog");
    }

    function renderCourses() {
      const keyword = search.value
        .trim()
        .toLowerCase();

      const filtered = data.courses.filter((course) => {
        const text = [
          course.title,
          course.description,
          course.id
        ].join(" ").toLowerCase();

        return text.includes(keyword);
      });

      grid.replaceChildren();

      if (filtered.length === 0) {
        showMessage("مفيش كورسات مطابقة للبحث.");
        return;
      }

      filtered.forEach((course) => {
        grid.appendChild(createCourseCard(course));
      });
    }

    search.addEventListener("input", renderCourses);

    renderCourses();

  } catch (error) {
    console.error("Failed to load courses:", error);

    showMessage(
      "حصلت مشكلة في تحميل المناهج. " +
      "شغلي الموقع باستخدام Live Server " +
      "وتأكدي من وجود catalog.json."
    );
  }
})();
