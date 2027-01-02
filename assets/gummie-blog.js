if (!customElements.get("gummie-blog-filter")) {
  customElements.define(
    "gummie-blog-filter",
    class GummieBlogFilter extends HTMLElement {
      connectedCallback() {
        this.currentUrl = window.location.pathname + window.location.search;
        this.onClick = this.onClick.bind(this);
        this.onPopState = this.onPopState.bind(this);
        this.addEventListener("click", this.onClick);
        window.addEventListener("popstate", this.onPopState);
      }

      disconnectedCallback() {
        this.removeEventListener("click", this.onClick);
        window.removeEventListener("popstate", this.onPopState);
        this.controller?.abort();
      }

      onClick(event) {
        const link = event.target.closest(".gummie-blog__filter");
        if (
          !link ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;

        event.preventDefault();
        const url = link.pathname + link.search;
        if (url !== this.currentUrl) this.load(url, true);
      }

      onPopState() {
        const url = window.location.pathname + window.location.search;
        if (url !== this.currentUrl) this.load(url, false);
      }

      async load(url, addToHistory) {
        this.controller?.abort();
        this.controller = new AbortController();
        const results = this.querySelector(".gummie-blog__results");
        results.setAttribute("aria-busy", "true");

        try {
          const requestUrl = new URL(url, window.location.origin);
          requestUrl.searchParams.set("section_id", this.dataset.sectionId);
          const response = await fetch(requestUrl, {
            signal: this.controller.signal,
          });
          if (!response.ok) throw new Error(response.status);

          const html = new DOMParser().parseFromString(
            await response.text(),
            "text/html",
          );
          const newResults = html.querySelector(".gummie-blog__results");
          if (!newResults) throw new Error("Results not found");

          results.replaceWith(newResults);
          this.currentUrl = url;
          if (addToHistory) window.history.pushState({}, "", url);
          this.updateTabs();
        } catch (error) {
          if (error.name !== "AbortError") window.location.assign(url);
        }
      }

      updateTabs() {
        const path = this.currentUrl.split("?")[0];

        this.querySelectorAll(".gummie-blog__filter").forEach((link) => {
          if (link.pathname === path) {
            link.setAttribute("aria-current", "page");
            this.querySelector("[data-status]").textContent =
              `Showing: ${link.textContent.trim()}`;
          } else {
            link.removeAttribute("aria-current");
          }
        });
      }
    },
  );
}
