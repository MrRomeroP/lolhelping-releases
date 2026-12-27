// Inglés en el HTML; el español está en es.js. Sin peticiones, cookies ni analíticas.
(() => {
  const es = window.ES, root = document.documentElement;
  const all = (selector, use) => document.querySelectorAll(selector).forEach(use);
  // Cada texto en inglés se toma de la propia página.
  const fields = [];
  const track = (attribute, read, write) => all(`[${attribute}]`, el =>
    fields.push({ en: read(el), es: es[el.getAttribute(attribute)], write: value => write(el, value) }));
  track("data-i18n", el => el.innerHTML, (el, value) => { el.innerHTML = value; });
  for (const [key, name] of [["alt", "alt"], ["label", "aria-label"], ["content", "content"]])
    track(`data-i18n-${key}`, el => el.getAttribute(name), (el, value) => el.setAttribute(name, value));

  const stored = () => { try { return localStorage.getItem("lang"); } catch { return null; } };
  const known = value => value === "es" || value === "en";

  function apply(lang) {
    root.lang = lang;
    for (const field of fields) field.write(field[lang]);
    all("[data-only]", el => { el.hidden = el.dataset.only !== lang; });
    all("[data-lang]", el => el.setAttribute("aria-pressed", String(el.dataset.lang === lang)));
    // Conserva el idioma al cambiar de página aunque el navegador bloquee el almacenamiento.
    all("a[href]", el => {
      const href = el.getAttribute("href");
      if (/^(\.\/|[a-z]+\.html)/.test(href)) {
        const [path, hash] = href.split("#");
        el.setAttribute("href", path.split("?")[0] + (lang === "es" ? "?lang=es" : "") + (hash ? "#" + hash : ""));
      }
    });
  }

  const asked = new URLSearchParams(location.search).get("lang");
  const saved = stored();
  apply(known(asked) ? asked : known(saved) ? saved : "en");

  all(".lang", el => { el.hidden = false; });
  all("[data-lang]", el => el.addEventListener("click", () => {
    const lang = el.dataset.lang;
    apply(lang);
    try { localStorage.setItem("lang", lang); } catch { /* El enlace conserva el idioma. */ }
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
  }));

  const viewer = document.getElementById("viewer");
  if (viewer) {
    const image = viewer.querySelector("img");
    all("[data-zoom]", el => el.addEventListener("click", event => {
      event.preventDefault();
      image.src = el.getAttribute("href");
      image.alt = el.querySelector("img").alt;
      viewer.showModal();
    }));
    viewer.addEventListener("click", event => { if (event.target !== image) viewer.close(); });
  }
})();
