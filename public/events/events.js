(() => {
  const find = (selector) => document.querySelector(selector);
  const mast = find(".mast");
  const menu = find(".menu");
  function setMenu(open) {
    mast.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    if (open) find("#nav a").focus({preventScroll: true});
  }
  menu.addEventListener("click", () => setMenu(!mast.classList.contains("open")));
  document.addEventListener("click", event => {
    if (!mast.contains(event.target) || event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && mast.classList.contains("open")) {
      setMenu(false);
      menu.focus();
    }
  });
  mast.addEventListener("focusout", event => {
    if (event.relatedTarget && !mast.contains(event.relatedTarget)) setMenu(false);
  });

  // Фото перелистываются только по запросу посетителя.
  const scene = find(".scene");
  const hero = find(".hero");
  const controls = find(".controls");
  const photos = [
    ["stage-entrance-v2", scene.firstElementChild.alt],
    ["life-festival-motion-real", "Хоровод на поляне во время фестиваля"],
    ["stage-microphone-v2", "Александр выступает с микрофоном"],
    ["community-tunnel-v2", "Участники проходят через живой коридор"],
    ["fire-archive", "Александр на огненном выступлении"]
  ];
  const imageURL = name => "../images/alexander-" + name + ".webp";
  controls.hidden = false;
  let index = 0;
  let requested = 0;
  function showPhoto(delta) {
    requested = (requested + delta + photos.length) % photos.length;
    const target = requested;
    const image = new Image();
    image.alt = photos[target][1];
    image.style.opacity = "0";
    image.onload = () => {
      if (target !== requested || index === target) return;
      index = target;
      const previous = scene.querySelectorAll("img");
      scene.append(image);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        image.style.opacity = "1";
        previous.forEach(node => { node.style.opacity = "0"; });
      }));
      setTimeout(() => previous.forEach(node => node.remove()), 500);
      find(".counter b").textContent = String(index + 1).padStart(2, "0");
      controls.style.setProperty("--progress", (index + 1) * 100 / photos.length + "%");
    };
    image.onerror = () => { if (requested === target) requested = index; };
    image.src = imageURL(photos[target][0]);
  }
  find(".next").addEventListener("click", () => showPhoto(1));
  find(".prev").addEventListener("click", () => showPhoto(-1));
  controls.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft") showPhoto(-1);
    if (event.key === "ArrowRight") showPhoto(1);
  });
  let touch;
  hero.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive: true});
  hero.addEventListener("touchend", event => {
    if (!touch || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.5)) showPhoto(dx < 0 ? 1 : -1);
    touch = null;
  });

  const items = Array.from(document.querySelectorAll(".practice-list details"));
  const practice = find(".practice-image img");
  const caption = find(".practice-image figcaption");
  items.forEach(item => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      items.forEach(other => { if (item !== other) other.open = false; });
      practice.alt = item.dataset.alt;
      practice.src = imageURL(item.dataset.photo);
      caption.textContent = item.dataset.caption || "";
      caption.hidden = !item.dataset.caption;
    });
  });

  const message = find("#message");
  const mail = find("#mail");
  const email = find(".address a").textContent;
  const subject = encodeURIComponent("Приглашение Александра Благова на мероприятие");
  function updateLink() {
    mail.href = "mailto:" + email + "?subject=" + subject + "&body=" + encodeURIComponent(message.value.replace(/\n/g, "\r\n"));
  }
  message.addEventListener("input", updateLink);
  window.addEventListener("pageshow", updateLink);
  updateLink();
  let selected = "Формат и время:";
  document.querySelectorAll(".choose").forEach(link => {
    link.addEventListener("click", () => {
      const card = link.closest("article");
      const next = "Формат и время: " + card.querySelector("h3").textContent + ", " + card.querySelector(".photo span").textContent;
      // Preserve any line the visitor already edited.
      message.value = message.value.split("\n").map(line => line === selected || line === "Формат и время:" ? next : line).join("\n");
      selected = next;
      updateLink();
    });
  });
  document.querySelectorAll("[data-copy]").forEach(button => {
    button.hidden = false;
    const status = button.parentElement.nextElementSibling;
    const isMail = button.dataset.copy === "email";
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      try {
        const value = isMail ? email : message.value;
        if (value) await navigator.clipboard.writeText(value);
        status.textContent = !value ? "Введите текст приглашения" : isMail ? "Адрес скопирован" : "Текст скопирован";
      } catch {
        if (isMail) {
          const range = document.createRange();
          range.selectNodeContents(find(".address a"));
          window.getSelection().removeAllRanges();
          window.getSelection().addRange(range);
        } else {
          message.focus();
          message.select();
        }
        status.textContent = "Скопируйте выделенный текст вручную";
      }
      timer = setTimeout(() => { status.textContent = ""; }, 4200);
    });
  });
})();
