// Soft light that follows the mouse cursor.
// Skipped on touch screens and when the visitor asks for reduced motion.
(function () {
  var glow = document.querySelector(".glow");
  if (!glow) return;

  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover || reduced) return;

  var x = 0;
  var y = 0;
  var inside = false; // is the mouse currently over the page?
  var queued = false;

  function paint() {
    queued = false;
    if (!inside) return; // the mouse left before this frame ran
    glow.style.setProperty("--x", x + "px");
    glow.style.setProperty("--y", y + "px");
    glow.classList.add("on");
  }

  function turnOff() {
    inside = false;
    glow.classList.remove("on");
  }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return; // ignore fingers and pens
    x = e.clientX;
    y = e.clientY;
    inside = true;
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  });

  document.documentElement.addEventListener("pointerleave", turnOff);
  window.addEventListener("blur", turnOff);
})();

// Screenshot carousels: one image at a time, with arrows, a counter,
// the keyboard arrow keys and swiping on phones.
(function () {
  var arrowPaths = { prev: "M10 3L5 8l5 5", next: "M6 3l5 5-5 5" };

  // Full-size viewer: clicking a screenshot shows it over the page.
  // Escape, the close button, or a click anywhere off the image closes it.
  var viewer = null;

  function openViewer(img) {
    if (!viewer) {
      viewer = document.createElement("dialog");
      viewer.className = "viewer";
      viewer.setAttribute("aria-label", "Full-size image");
      viewer.innerHTML =
        '<button type="button" class="viewer-close" aria-label="Close">' +
        '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>' +
        "</button><img alt=\"\">";
      viewer.addEventListener("click", function (e) {
        if (e.target.tagName !== "IMG") viewer.close();
      });
      document.body.append(viewer);
    }
    var big = viewer.querySelector("img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    viewer.showModal(); // the browser closes it on Escape
  }

  function makeButton(kind, label) {
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + arrowPaths[kind] + '"/></svg>';
    return button;
  }

  document.querySelectorAll(".carousel").forEach(function (carousel) {
    var slides = carousel.querySelectorAll(".carousel-slide");
    var frame = carousel.querySelector(".carousel-frame");
    if (slides.length === 0 || !frame) return;

    var index = 0;
    var count = document.createElement("span");
    count.className = "carousel-count";
    count.setAttribute("aria-live", "polite");

    function show(i) {
      // If keyboard focus is on the slide being hidden, move it to the new one.
      var slideHadFocus = Array.prototype.indexOf.call(slides, document.activeElement) !== -1;
      index = (i + slides.length) % slides.length; // wrap around at the ends
      slides.forEach(function (slide, n) {
        slide.classList.toggle("current", n === index);
      });
      if (slideHadFocus) slides[index].focus();
      // Images marked loading="lazy" load when shown; fetch the neighbours
      // early so the next click is instant.
      [index + 1, index - 1].forEach(function (n) {
        var img = slides[(n + slides.length) % slides.length].querySelector("img");
        if (img) img.loading = "eager";
      });
      count.textContent = index + 1 + " / " + slides.length;
    }

    carousel.classList.add("ready");
    show(0);

    slides.forEach(function (slide) {
      slide.addEventListener("click", function (e) {
        // Let Ctrl/Cmd/Shift/middle clicks open the image in a new tab as usual.
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openViewer(slide.querySelector("img"));
      });
    });
    if (slides.length === 1) return; // a single image needs no controls

    var prev = makeButton("prev", "Previous image");
    var next = makeButton("next", "Next image");
    prev.addEventListener("click", function () { show(index - 1); });
    next.addEventListener("click", function () { show(index + 1); });

    var controls = document.createElement("div");
    controls.className = "carousel-controls";
    controls.append(prev, count, next);
    frame.after(controls);

    carousel.addEventListener("keydown", function (e) {
      // Leave shortcuts such as Alt+Left (browser Back) alone.
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === "ArrowLeft") { show(index - 1); e.preventDefault(); }
      if (e.key === "ArrowRight") { show(index + 1); e.preventDefault(); }
    });

    // Swipe: a mostly sideways touch drag of 40px or more changes the slide.
    var startX = null;
    var startY = 0;
    frame.addEventListener("touchstart", function (e) {
      if (e.touches.length > 1) { startX = null; return; } // a pinch, not a swipe
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    frame.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      var dy = e.changedTouches[0].clientY - startY;
      startX = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1));
    });
  });
})();
