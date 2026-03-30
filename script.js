document.addEventListener("DOMContentLoaded", () => {
  const themeBtn = document.getElementById("theme-btn");
  const themeStyle = document.getElementById("theme-style");

  if (themeBtn && themeStyle) {
    themeBtn.addEventListener("click", () => {
      if (themeStyle.getAttribute("href") === "./green.css") {
        themeStyle.setAttribute("href", "./red.css");
        themeBtn.textContent = "Change theme to green";
      } else {
        themeStyle.setAttribute("href", "./green.css");
        themeBtn.textContent = "Change theme to red";
      }
    });
  }

  const toggleExperienceBtn = document.getElementById("toggle-experience-btn");
  const experienceSection = document.getElementById("experience-section");

  if (toggleExperienceBtn && experienceSection) {
    toggleExperienceBtn.addEventListener("click", () => {
      if (experienceSection.style.display === "none") {
        experienceSection.style.display = "";
        toggleExperienceBtn.textContent = 'Hide "Experience"';
      } else {
        experienceSection.style.display = "none";
        toggleExperienceBtn.textContent = 'Show "Experience"';
      }
    });
  }
});
