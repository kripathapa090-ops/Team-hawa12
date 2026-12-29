(() => {
  "use strict";

  const data = window.BOOK_DATA;
  const bookPage = document.getElementById("bookPage");
  const pageFront = document.getElementById("pageFront");
  const pageBack = document.getElementById("pageBack");
  const underImage = document.getElementById("underImage");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const pageLabel = document.getElementById("pageLabel");
  const pageCount = document.getElementById("pageCount");
  const progressBar = document.getElementById("progressBar");
  const hint = document.getElementById("hint");

  // The two custom opening pages come before the original PDF pages.
  const totalPages = data.pages.length + 2;
  let currentPage = 0;
  let isAnimating = false;

  const titlePageMarkup = `
    <section class="title-page" aria-label="Title page">
      <div class="ornament">✦ &nbsp; ✦ &nbsp; ✦</div>
      <h2>Part of Internet</h2>
      <div class="subtitle">An introduction to the connected world</div>
      <div class="byline">Written by</div>
      <div class="author">Bilgest</div>
    </section>`;

  function sourceImageFor(index) {
    if (index < 2) return null;
    return data.pages[index - 2];
  }

  function makePageMarkup(index) {
    if (index === 0) {
      return `<div class="cover-content">
        <div class="cover-rule"></div>
        <p class="cover-kicker">A DIGITAL BOOK</p>
        <h1>Part of<br><em>Internet</em></h1>
        <div class="cover-bottom"><span class="cover-author">BILGEST</span><span class="cover-seal">✦</span></div>
      </div>`;
    }
    if (index === 1) return titlePageMarkup;
    const src = sourceImageFor(index);
    return `<img src="${src}" alt="Original book page ${index - 1}" draggable="false">`;
  }

  function labelFor(index) {
    if (index === 0) return "Cover";
    if (index === 1) return "Title page";
    return `Original page ${index - 1}`;
  }

  function updateStatus() {
    pageLabel.textContent = labelFor(currentPage);
    pageCount.textContent = `${currentPage + 1} / ${totalPages}`;
    progressBar.style.width = `${((currentPage + 1) / totalPages) * 100}%`;
    prevBtn.disabled = currentPage === 0 || isAnimating;
    nextBtn.disabled = currentPage === totalPages - 1 || isAnimating;
    hint.textContent = currentPage === 0
      ? "Turn the page to begin reading"
      : currentPage === totalPages - 1 ? "You have reached the end of the book" : "Enjoy your reading";
  }

  function setUnderPage(index) {
    const next = index + 1;
    const src = sourceImageFor(next);
    if (src) {
      underImage.src = src;
      underImage.alt = `Next book page ${next - 1}`;
      underImage.style.display = "block";
    } else {
      underImage.removeAttribute("src");
      underImage.style.display = "none";
    }
  }

  function setBackPage(index) {
    const next = index + 1;
    const src = sourceImageFor(next);
    if (src) {
      pageBack.innerHTML = `<img src="${src}" alt="Page turning back">`;
    } else if (next === 1) {
      pageBack.innerHTML = titlePageMarkup;
    } else {
      pageBack.innerHTML = "";
    }
  }

  function renderCurrent() {
    pageFront.innerHTML = makePageMarkup(currentPage);
    setUnderPage(currentPage);
    setBackPage(currentPage);
    bookPage.classList.remove("turning");
    updateStatus();
  }

  function turn(direction) {
    if (isAnimating) return;
    const target = currentPage + direction;
    if (target < 0 || target >= totalPages) return;

    isAnimating = true;
    updateStatus();

    if (direction > 0) {
      // Load the next sheet underneath before the current sheet turns away.
      setUnderPage(currentPage);
      setBackPage(currentPage);
      requestAnimationFrame(() => {
        bookPage.classList.add("turning");
      });
    } else {
      // Turn back toward the previous sheet, showing that page on the reverse.
      setUnderPage(currentPage - 2);
      setBackPage(currentPage - 2);
      bookPage.style.transitionDuration = "360ms";
      bookPage.style.transformOrigin = "right center";
      bookPage.classList.remove("turning");
      bookPage.style.transform = "rotateY(180deg)";
    }

    window.setTimeout(() => {
      currentPage = target;
      bookPage.style.transitionDuration = "";
      bookPage.style.transformOrigin = "";
      bookPage.style.transform = "";
      renderCurrent();
      isAnimating = false;
      updateStatus();
    }, direction > 0 ? 740 : 380);
  }

  prevBtn.addEventListener("click", () => turn(-1));
  nextBtn.addEventListener("click", () => turn(1));

  document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault(); turn(1);
    } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault(); turn(-1);
    } else if (event.key === "Home") {
      currentPage = 0; renderCurrent();
    } else if (event.key === "End") {
      currentPage = totalPages - 1; renderCurrent();
    }
  });

  document.getElementById("contentsBtn").addEventListener("click", () => {
    // The PDF's original index begins on its first source page.
    currentPage = 2;
    renderCurrent();
  });
  document.getElementById("printBtn").addEventListener("click", () => window.print());
  document.getElementById("fullscreenBtn").addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
    } catch (error) {
      console.warn("Fullscreen is not available in this browser.", error);
    }
  });

  renderCurrent();
})();
