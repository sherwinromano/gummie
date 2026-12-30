if (!customElements.get("header-cards-slider")) {
  customElements.define(
    "header-cards-slider",
    class HeaderCardsSlider extends HTMLElement {
      connectedCallback() {
        this.list = this.querySelector(".header-cards__list");
        this.prev = this.querySelector(".header-cards__arrow--prev");
        this.next = this.querySelector(".header-cards__arrow--next");
        this.update = this.update.bind(this);
        this.onPrev = () => this.move(-1);
        this.onNext = () => this.move(1);

        this.prev.addEventListener("click", this.onPrev);
        this.next.addEventListener("click", this.onNext);
        this.list.addEventListener("scroll", this.update, { passive: true });

        // The list has no size while the menu is closed, so re-check when it gets one
        this.observer = new ResizeObserver(this.update);
        this.observer.observe(this.list);
      }

      disconnectedCallback() {
        this.observer.disconnect();
        this.prev.removeEventListener("click", this.onPrev);
        this.next.removeEventListener("click", this.onNext);
        this.list.removeEventListener("scroll", this.update);
      }

      move(direction) {
        const card = this.list.firstElementChild;
        const gap = parseFloat(getComputedStyle(this.list).columnGap) || 0;
        this.list.scrollBy({ left: direction * (card.offsetWidth + gap) });
      }

      update() {
        const max = this.list.scrollWidth - this.list.clientWidth;
        this.prev.disabled = this.list.scrollLeft <= 1;
        this.next.disabled = this.list.scrollLeft >= max - 1;
      }
    },
  );
}
