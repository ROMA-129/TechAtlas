
/* =========================================
   TechAtlas — Global JavaScript
   Theme, Logo, Storage, JSON Loader
   ========================================= */

(() => {
  "use strict";

  const root = document.body.dataset.root || "";

  const themeButton =
    document.getElementById("theme-toggle");

  const siteLogo =
    document.getElementById("site-logo");

  const heroImage =
    document.getElementById("hero-city");

  const storagePrefix = "techatlas-";

  /* =====================================
     Theme System
     ===================================== */

  function getSavedTheme() {
    try {
      const savedTheme =
        localStorage.getItem("techatlas-theme");

      if (
        savedTheme === "dark" ||
        savedTheme === "light"
      ) {
        return savedTheme;
      }
    } catch (error) {
      console.warn(
        "Could not read saved theme:",
        error
      );
    }

    return "light";
  }

  function applyTheme(theme) {

    const selectedTheme =
      theme === "dark" ? "dark" : "light";

    // Change the entire website theme
    document.documentElement.setAttribute(
      "data-theme",
      selectedTheme
    );

    // Update theme toggle button
    if (themeButton) {

      themeButton.textContent =
        selectedTheme === "dark" ? "☀" : "☾";

      themeButton.setAttribute(
        "aria-label",
        selectedTheme === "dark"
          ? "تفعيل الوضع الفاتح"
          : "تفعيل الوضع الداكن"
      );

      themeButton.setAttribute(
        "aria-pressed",
        String(selectedTheme === "dark")
      );
    }

    // Change logo according to theme
    if (siteLogo) {

      siteLogo.src =
        root +
        "assets/images/" +
        (
          selectedTheme === "dark"
            ? "logo-dark1.png"
            : "logo-light1.png"
        );
    }

    // Change homepage city image
    if (heroImage) {

      heroImage.src =
        root +
        "assets/images/" +
        (
          selectedTheme === "dark"
            ? "hero-dark.webp"
            : "hero-light.webp"
        );
    }

    // Notify other components
    document.dispatchEvent(
      new CustomEvent(
        "techatlas:themechange",
        {
          detail: {
            theme: selectedTheme
          }
        }
      )
    );
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(
        "techatlas-theme",
        theme
      );
    } catch (error) {
      console.warn(
        "Could not save theme:",
        error
      );
    }
  }

  function toggleTheme() {

    const currentTheme =
      document.documentElement.getAttribute(
        "data-theme"
      );

    const newTheme =
      currentTheme === "dark"
        ? "light"
        : "dark";

    applyTheme(newTheme);
    saveTheme(newTheme);
  }

  /* Initialize theme */
  applyTheme(getSavedTheme());

  /* Theme button */
  if (themeButton) {
    themeButton.addEventListener(
      "click",
      toggleTheme
    );
  }

  /* =====================================
     Local Storage Helpers
     ===================================== */

  function read(key, defaultValue = null) {
    try {
      const value = localStorage.getItem(
        storagePrefix + key
      );

      if (value === null) {
        return defaultValue;
      }

      return JSON.parse(value);

    } catch (error) {
      console.warn(
        "Could not read data:",
        error
      );

      return defaultValue;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(
        storagePrefix + key,
        JSON.stringify(value)
      );

      return true;

    } catch (error) {
      console.error(
        "Could not save data:",
        error
      );

      return false;
    }
  }

  /* =====================================
     JSON Loader
     ===================================== */

  async function loadJSON(relativePath) {

    const response = await fetch(
      root + relativePath,
      {
        cache: "no-cache"
      }
    );

    if (!response.ok) {
      throw new Error(
        "Failed to load " +
        relativePath +
        " (HTTP " +
        response.status +
        ")"
      );
    }

    return await response.json();
  }

  /* =====================================
     Global API
     ===================================== */

  window.TechAtlas = {
    root,
    read,
    write,
    loadJSON,
    applyTheme,
    toggleTheme
  };

})();
