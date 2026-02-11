// =================== Footer year ===================
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();


// =================== Teacher toggle ===================
document.querySelectorAll("[data-teacher]").forEach((card) => {
  const btn = card.querySelector(".toggleBtn");
  const top = card.querySelector(".teacherTop");
  if (!btn || !top) return;

  function toggle() {
    const open = card.classList.toggle("open");
    btn.setAttribute("aria-expanded", open ? "true" : "false");
  }

  btn.addEventListener("click", toggle);
  top.addEventListener("click", toggle);
});


// =================== Registration (Telegram / Worker) ===================
// ✅ Cloudflare Worker URL (o'zingniki bilan almashtir)
// Misol: "https://deutsch-school-form.yourname.workers.dev"
const API_URL = "https://purple-snowflake-4e9c.dena01programmer.workers.dev";

const form = document.getElementById("signupForm");
const countrySelect = document.getElementById("countrySelect");
const moreFields = document.getElementById("moreFields");
const statusEl = document.getElementById("formStatus");

// hidden class bo‘lmasa ham ishlashi uchun fallback:
function hide(el) {
  if (!el) return;
  el.classList.add("hidden");
  // agar .hidden CSS'da yo‘q bo‘lsa:
  el.style.display = "none";
}
function show(el) {
  if (!el) return;
  el.classList.remove("hidden");
  el.style.display = "";
}

function setStatus(text, color = "#6B7280") {
  if (!statusEl) return;
  statusEl.textContent = text;
  statusEl.style.color = color;
}

function toggleMoreFields() {
  if (!countrySelect || !moreFields) return;
  if (countrySelect.value) show(moreFields);
  else hide(moreFields);
}

// initial
toggleMoreFields();

// change
if (countrySelect) {
  countrySelect.addEventListener("change", toggleMoreFields);
}

// submit
if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // API_URL tekshiruvi
    if (!API_URL || API_URL.includes("REPLACE_WITH_YOUR_WORKER_URL")) {
      setStatus("❌ API_URL qo‘yilmagan. Worker URL ni kiriting.", "crimson");
      return;
    }

    const data = {
      country: (form.country?.value || "").trim(),
      firstName: (form.firstName?.value || "").trim(),
      lastName: (form.lastName?.value || "").trim(),
      phone: (form.phone?.value || "").trim(),
    };

    // oddiy tekshiruvlar
    if (!data.country) return setStatus("Davlatni tanlang.", "crimson");
    if (!data.firstName || !data.lastName || !data.phone) {
      return setStatus("Hamma maydonlarni to‘ldiring.", "crimson");
    }

    // telefonni eng sodda tekshiruv (ixtiyoriy)
    const phoneCompact = data.phone.replace(/\s|-/g, "");
    if (!/^\+?\d{7,15}$/.test(phoneCompact)) {
      return setStatus("Telefon raqam noto‘g‘ri ko‘rinishda.", "crimson");
    }

    try {
      setStatus("Yuborilmoqda...", "#0b1f3a");

      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      // Worker ba'zan JSON, ba'zan text qaytaradi — ikkisini ham ushlaymiz
      const contentType = res.headers.get("content-type") || "";
      const payload = contentType.includes("application/json")
        ? await res.json().catch(() => ({}))
        : { text: await res.text().catch(() => "") };

      if (!res.ok) {
        const msg =
          payload?.error ||
          payload?.message ||
          payload?.text ||
          "Xatolik yuz berdi.";
        throw new Error(msg);
      }

      setStatus("✅ Yuborildi! Tez orada bog‘lanamiz.", "green");
      form.reset();
      toggleMoreFields();
    } catch (err) {
      console.error(err);
      setStatus("❌ Yuborilmadi. Keyinroq qayta urinib ko‘ring.", "crimson");
    }
  });
}


// =================== Scroll reveal (sekin chiqib kelish) ===================
const revealEls = document.querySelectorAll(".reveal");

// Agar sahifada .reveal bo‘lmasa ham xato bermasin
if (revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          io.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -10% 0px",
    }
  );

  revealEls.forEach((el, idx) => {
    const d = (idx % 4) + 1;
    el.setAttribute("data-delay", String(d));
    io.observe(el);
  });
}
