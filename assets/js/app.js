const authors = window.authors || [];
const siteConfig = window.siteConfig || {};

const state = {
  search: "",
  era: "all",
  activeAuthorId: siteConfig.defaultAuthorId,
};

const enabledAuthors = authors.filter((author) => author.enabled);
const eras = ["all", ...new Set(enabledAuthors.map((author) => author.era))];

const refs = {
  authorsCount: document.getElementById("authors-count"),
  worksCount: document.getElementById("works-count"),
  heroBooks: document.getElementById("hero-books"),
  heroQuote: document.getElementById("hero-quote"),
  heroQuoteAuthor: document.getElementById("hero-quote-author"),
  filterChips: document.getElementById("filter-chips"),
  authorSearch: document.getElementById("author-search"),
  authorsGrid: document.getElementById("authors-grid"),
  mapTitle: document.getElementById("map-title"),
  mapDescription: document.getElementById("map-description"),
  mapPoints: document.getElementById("map-points"),
  focusCard: document.getElementById("focus-card"),
  focusMeta: document.getElementById("focus-meta"),
  booksGrid: document.getElementById("books-grid"),
  booksNote: document.getElementById("books-note"),
  navToggle: document.querySelector(".nav-toggle"),
  siteNav: document.getElementById("site-nav"),
  footerProject: document.getElementById("footer-project"),
  footerYear: document.getElementById("footer-year"),
  footerDesign: document.getElementById("footer-design"),
  footerContent: document.getElementById("footer-content"),
  footerGroup: document.getElementById("footer-group"),
};

function getActiveAuthor() {
  return enabledAuthors.find((author) => author.id === state.activeAuthorId) ?? enabledAuthors[0];
}

function getFilteredAuthors() {
  const query = state.search.trim().toLowerCase();

  return enabledAuthors.filter((author) => {
    const matchesEra = state.era === "all" || author.era === state.era;
    const haystack = [author.name, author.genre, author.place, author.tag, author.era].join(" ").toLowerCase();
    const matchesSearch = !query || haystack.includes(query);

    return matchesEra && matchesSearch;
  });
}

function createHeroBooks() {
  const books = enabledAuthors
    .slice(0, 3)
    .flatMap((author) => author.works.slice(0, 1).map((work) => ({ ...work, author: author.name })))
    .slice(0, 3);

  refs.heroBooks.innerHTML = `
    <h2 class="hero-books__title">Книги, которые сразу цепляют взгляд</h2>
    <div class="hero-books__grid">
      ${books
        .map(
          (book) => `
            <article class="hero-book">
              <img src="${book.cover}" alt="${book.title}" loading="lazy" />
              <span>${book.title}</span>
            </article>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderStats() {
  refs.authorsCount.textContent = String(enabledAuthors.length);
  refs.worksCount.textContent = String(enabledAuthors.reduce((sum, author) => sum + author.works.length, 0));
  refs.heroQuote.textContent = siteConfig.heroQuote;
  refs.heroQuoteAuthor.textContent = siteConfig.heroQuoteAuthor;
  refs.mapTitle.textContent = siteConfig.mapTitle;
  refs.mapDescription.textContent = siteConfig.mapDescription;
}


function renderFooter() {
  refs.footerProject.textContent = siteConfig.footerProject;
  refs.footerYear.textContent = siteConfig.footerYear;
  refs.footerDesign.textContent = siteConfig.footerDesign;
  refs.footerContent.textContent = siteConfig.footerContent;
  refs.footerGroup.textContent = siteConfig.footerGroup;
}

function renderFilterChips() {
  refs.filterChips.innerHTML = eras
    .map(
      (era) => `
        <button class="filter-chip ${state.era === era ? "is-active" : ""}" type="button" data-era="${era}">
          ${era === "all" ? "Все эпохи" : era}
        </button>
      `,
    )
    .join("");
}

function renderAuthors() {
  const filteredAuthors = getFilteredAuthors();

  if (!filteredAuthors.some((author) => author.id === state.activeAuthorId)) {
    state.activeAuthorId = filteredAuthors[0]?.id ?? enabledAuthors[0]?.id;
  }

  if (!filteredAuthors.length) {
    refs.authorsGrid.innerHTML = `
      <div class="empty-state">
        Ничего не найдено. Попробуй убрать фильтр или поменять запрос.
      </div>
    `;
    refs.focusCard.innerHTML = "";
    refs.focusMeta.innerHTML = "";
    refs.booksGrid.innerHTML = "";
    refs.booksNote.textContent = "";
    return;
  }

  refs.authorsGrid.innerHTML = filteredAuthors
    .map(
      (author) => `
        <article class="author-card ${author.id === state.activeAuthorId ? "is-active" : ""}" tabindex="0" data-author-id="${author.id}">
          <div class="author-card__portrait">
            <img src="${author.images.portraitBw}" alt="${author.name}" loading="lazy" />
          </div>
          <h3 class="author-card__name">${author.name}</h3>
          <p class="author-card__meta">${author.era} · ${author.genre}</p>
          <p class="author-card__tag">${author.tag}</p>
        </article>
      `,
    )
    .join("");

  renderActiveAuthor();
}

function renderMapPoints() {
  refs.mapPoints.innerHTML = enabledAuthors
    .map(
      (author) => `
        <article class="map-point">
          <div class="map-point__thumb">
            <img src="${author.images.portraitColor}" alt="${author.name}" loading="lazy" />
          </div>
          <div>
            <p class="map-point__name">${author.name}</p>
            <p class="map-point__place">${author.place} · ${author.era}</p>
          </div>
          <button class="map-point__jump" type="button" data-author-id="${author.id}">Открыть</button>
        </article>
      `,
    )
    .join("");
}

function renderActiveAuthor() {
  const author = getActiveAuthor();
  if (!author) return;

  refs.focusMeta.innerHTML = [author.era, author.genre, author.place]
    .map((item) => `<span class="focus-pill">${item}</span>`)
    .join("");

  refs.focusCard.innerHTML = `
    <div class="focus-card__media">
      <img src="${author.images.portraitColor}" alt="${author.name}" />
    </div>
    <div class="focus-card__body">
      <div>
        <h3 class="focus-card__title">${author.name}</h3>
        <div class="focus-card__subtitle">${author.birth}${author.death ? `–${author.death}` : ""} · ${author.tag}</div>
      </div>
      <p class="focus-card__bio">${author.bio}</p>
      <div class="focus-highlights">
        <article class="focus-highlight">
          <span>Ключевая эпоха</span>
          <strong>${author.era}</strong>
        </article>
        <article class="focus-highlight">
          <span>Главный акцент</span>
          <strong>${author.featuredWork}</strong>
        </article>
        <article class="focus-highlight">
          <span>Произведений на странице</span>
          <strong>${author.works.length}</strong>
        </article>
      </div>
      <div>
        <a class="button button--primary" href="#books">Смотреть книги</a>
      </div>
    </div>
  `;

  refs.booksNote.textContent = `Подборка для автора: ${author.name}`;
  refs.booksGrid.innerHTML = author.works
    .map(
      (book) => `
        <article class="book-card">
          <div class="book-card__cover">
            <img src="${book.cover}" alt="${book.title}" loading="lazy" />
          </div>
          <div class="book-card__body">
            <div>
              <h3 class="book-card__title">${book.title}</h3>
            </div>
            <p class="book-card__annotation">${book.annotation}</p>
            <div class="link-groups">
              ${renderLinkGroup("Читать", book.readLinks)}
              ${(book.audioLinks && book.audioLinks.length) ? renderLinkGroup("Аудио", book.audioLinks) : ""}
            </div>
          </div>
        </article>
      `,
    )
    .join("");

  history.replaceState(null, "", `#${author.id}`);
}

function renderLinkGroup(title, items) {
  return `
    <section class="link-group">
      <h3>${title}</h3>
      <div class="link-list">
        ${items
          .map(
            (item) => `<a href="${item.url}" target="_blank" rel="noopener noreferrer">${item.label}</a>`,
          )
          .join("")}
      </div>
    </section>
  `;
}

function setActiveAuthor(authorId, shouldScroll = false) {
  if (!enabledAuthors.some((author) => author.id === authorId)) return;

  state.activeAuthorId = authorId;
  renderAuthors();

  if (shouldScroll) {
    document.getElementById("focus")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function setupEvents() {
  refs.authorSearch.addEventListener("input", (event) => {
    state.search = event.currentTarget.value;
    renderAuthors();
  });

  refs.filterChips.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-era]");
    if (!chip) return;

    state.era = chip.dataset.era;
    renderFilterChips();
    renderAuthors();
  });

  refs.authorsGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-author-id]");
    if (!card) return;
    setActiveAuthor(card.dataset.authorId, true);
  });

  refs.authorsGrid.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-author-id]");
    if (!card) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setActiveAuthor(card.dataset.authorId, true);
    }
  });

  refs.mapPoints.addEventListener("click", (event) => {
    const button = event.target.closest("[data-author-id]");
    if (!button) return;
    setActiveAuthor(button.dataset.authorId, true);
  });

  const closeMobileNav = () => {
    refs.siteNav?.classList.remove("is-open");
    refs.navToggle?.setAttribute("aria-expanded", "false");
    document.body.classList.remove("nav-open");
  };

  refs.navToggle?.addEventListener("click", () => {
    const isOpen = refs.siteNav.classList.toggle("is-open");
    refs.navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  });

  refs.siteNav?.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      closeMobileNav();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileNav();
    }
  });

  document.addEventListener("click", (event) => {
    const isOpen = refs.siteNav?.classList.contains("is-open");
    if (!isOpen) return;
    if (refs.siteNav?.contains(event.target) || refs.navToggle?.contains(event.target)) return;
    closeMobileNav();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860) {
      closeMobileNav();
    }
  });
}

function initStateFromHash() {
  const hash = window.location.hash.replace("#", "").trim();
  if (enabledAuthors.some((author) => author.id === hash)) {
    state.activeAuthorId = hash;
  }
}

function init() {
  initStateFromHash();
  renderStats();
  createHeroBooks();
  renderFilterChips();
  renderMapPoints();
  renderAuthors();
  renderFooter();
  setupEvents();
}

init();
