if (!customElements.get("collections-sections-slider")) {
  customElements.define(
    "collections-sections-slider",
    class CollectionsSectionsSlider extends HTMLElement {
      connectedCallback() {
        this.track = this.querySelector("[data-track]");
        this.controls = this.querySelector("[data-controls]");
        this.prev = this.querySelector("[data-prev]");
        this.next = this.querySelector("[data-next]");
        if (!this.track || !this.controls) return;

        this.abort = new AbortController();
        const { signal } = this.abort;

        this.prev.addEventListener("click", () => this.move(-1), { signal });
        this.next.addEventListener("click", () => this.move(1), { signal });
        this.track.addEventListener("scroll", () => this.requestUpdate(), {
          passive: true,
          signal,
        });

        this.resizeObserver = new ResizeObserver(() => this.requestUpdate());
        this.resizeObserver.observe(this.track);
      }

      disconnectedCallback() {
        this.abort?.abort();
        this.resizeObserver?.disconnect();
        cancelAnimationFrame(this.frame);
      }

      get behavior() {
        return window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth";
      }

      move(direction) {
        const slide = this.track.firstElementChild;
        if (!slide) return;
        const gap = parseFloat(getComputedStyle(this.track).columnGap) || 0;
        this.track.scrollBy({
          left: direction * (slide.offsetWidth + gap),
          behavior: this.behavior,
        });
      }

      requestUpdate() {
        cancelAnimationFrame(this.frame);
        this.frame = requestAnimationFrame(() => this.update());
      }

      update() {
        const max = this.track.scrollWidth - this.track.clientWidth;
        this.controls.hidden = max <= 1;
        this.prev.setAttribute("aria-disabled", this.track.scrollLeft <= 1);
        this.next.setAttribute(
          "aria-disabled",
          this.track.scrollLeft >= max - 1,
        );
      }
    },
  );
}
