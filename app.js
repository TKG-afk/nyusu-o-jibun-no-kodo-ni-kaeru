(() => {
  const deck = document.getElementById("deck");
  const slides = [...document.querySelectorAll(".slide")];
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const currentPage = document.getElementById("currentPage");
  const totalPages = document.getElementById("totalPages");
  const currentTitle = document.getElementById("currentTitle");
  const progressBar = document.getElementById("progressBar");
  let index = 0;
  let touchStartX = null;

  const pad = (number) => String(number).padStart(2, "0");

  function fitDeck() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty("--stage-scale", scale);
  }

  function render() {
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === index;
      slide.classList.toggle("active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    currentPage.textContent = pad(index + 1);
    totalPages.textContent = pad(slides.length);
    currentTitle.textContent = slides[index].dataset.title;
    progressBar.style.width = `${((index + 1) / slides.length) * 100}%`;
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === slides.length - 1;
    document.title = `${slides[index].dataset.title}｜見るだけで終わらない就活`;
    history.replaceState(null, "", `#${index + 1}`);
  }

  function goTo(nextIndex) {
    const clamped = Math.max(0, Math.min(slides.length - 1, nextIndex));
    if (clamped === index) return;
    index = clamped;
    render();
  }

  prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn.addEventListener("click", () => goTo(index + 1));

  fullscreenBtn.addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.warn("Fullscreen mode is unavailable:", error);
    }
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    if (target instanceof HTMLButtonElement && (event.key === " " || event.key === "Enter")) {
      return;
    }

    if (["ArrowRight", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      goTo(index + 1);
    } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
      event.preventDefault();
      goTo(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(slides.length - 1);
    }
  });

  deck.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].clientX;
  }, { passive: true });

  deck.addEventListener("touchend", (event) => {
    if (touchStartX === null) return;
    const distance = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) > 70) {
      goTo(index + (distance < 0 ? 1 : -1));
    }
    touchStartX = null;
  }, { passive: true });

  document.querySelectorAll(".check-box").forEach((button) => {
    button.addEventListener("click", () => {
      button.closest(".check-item").classList.toggle("completed");
    });
  });

  const hashSlide = Number.parseInt(location.hash.slice(1), 10);
  if (Number.isInteger(hashSlide) && hashSlide >= 1 && hashSlide <= slides.length) {
    index = hashSlide - 1;
  }

  window.addEventListener("resize", fitDeck);
  document.addEventListener("fullscreenchange", fitDeck);
  fitDeck();
  render();
})();
