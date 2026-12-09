document.addEventListener("DOMContentLoaded", () => {
  const loginScreen = document.getElementById("loginScreen");
  const adminPanel = document.getElementById("adminPanel");
  const passwordInput = document.getElementById("password");
  const loginBtn = document.getElementById("loginBtn");
  const errPassword = document.getElementById("err-password");

  let allReviews = [];

  // ===== Функции расчёта (рефакторинг, ПК 1.5) =====

  function calculateAverage(reviews) {
    if (!reviews || reviews.length === 0) return 0; // защита от деления на ноль
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / reviews.length) * 100) / 100;
  }

  function calculateAverageByCategory(reviews, category) {
    const filtered = reviews.filter(r => r.category === category);
    return { category, average: calculateAverage(filtered), count: filtered.length };
  }

  function getCriticalReviews(reviews) {
    return reviews.filter(r => r.rating <= 2);
  }

  function filterReviews(reviews, { rating, category }) {
    return reviews.filter(r => {
      const byRating = !rating || r.rating === parseInt(rating);
      const byCategory = !category || r.category === category;
      return byRating && byCategory;
    });
  }

  // ===== Вход =====

  async function login() {
    errPassword.textContent = "";
    const password = passwordInput.value.trim();
    if (!password) { errPassword.textContent = "Введите пароль"; return; }

    try {
      const res = await fetch("php/auth.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password })
      });
      const result = await res.json();

      if (result.success) {
        loginScreen.classList.add("hidden");
        adminPanel.classList.remove("hidden");
        await loadReviews();
      } else {
        errPassword.textContent = result.error || "Неверный пароль";
      }
    } catch (e) {
      errPassword.textContent = "Ошибка сети. Проверьте сервер.";
    }
  }

  loginBtn.addEventListener("click", login);
  passwordInput.addEventListener("keydown", e => { if (e.key === "Enter") login(); });

  // ===== Загрузка =====

  async function loadReviews() {
    try {
      const res = await fetch("php/get_reviews.php");
      if (res.status === 403) {
        adminPanel.classList.add("hidden");
        loginScreen.classList.remove("hidden");
        errPassword.textContent = "Сессия истекла, войдите снова";
        return;
      }
      const result = await res.json();
      allReviews = result.reviews || [];
      renderAll();
    } catch (e) {
      alert("Не удалось загрузить отзывы");
    }
  }

  // ===== Отрисовка =====

  function renderAll() {
    renderStats();
    renderCategoryStats();
    renderCritical();
    renderList();
  }

  function renderStats() {
    document.getElementById("totalCount").textContent = allReviews.length;
    const avg = calculateAverage(allReviews);
    document.getElementById("avgRating").textContent = avg > 0 ? avg : "—";
    document.getElementById("criticalCount").textContent = getCriticalReviews(allReviews).length;
  }

  function renderCategoryStats() {
    const categories = ["Сервис", "Качество товара", "Скорость работы", "ИТ-поддержка"];
    const container = document.getElementById("categoryStats");
    container.innerHTML = categories.map(cat => {
      const { average, count } = calculateAverageByCategory(allReviews, cat);
      return `<div class="stat-card">
        <div class="label">${cat} (${count})</div>
        <div class="value">${count ? average : "—"}</div>
      </div>`;
    }).join("");
  }

  function ratingStars(r) {
    return "★".repeat(r) + "☆".repeat(5 - r);
  }

  function renderCritical() {
    const critical = getCriticalReviews(allReviews);
    const container = document.getElementById("criticalList");
    if (critical.length === 0) {
      container.innerHTML = `<p style="color:#64748b;font-size:14px;">Критических отзывов нет</p>`;
      return;
    }
    container.innerHTML = critical.map(r => `
      <div class="review-card critical">
        <div class="head">
          <span class="name">${escapeHtml(r.name)}</span>
          <span class="rating">${ratingStars(r.rating)}</span>
        </div>
        <div class="meta">${r.date} · ${escapeHtml(r.category)}</div>
        <div class="text">${escapeHtml(r.text)}</div>
      </div>
    `).join("");
  }

  function renderList() {
    const rating = document.getElementById("filterRating").value;
    const category = document.getElementById("filterCategory").value;
    const filtered = filterReviews(allReviews, { rating, category });

    const container = document.getElementById("reviewsList");
    if (filtered.length === 0) {
      container.innerHTML = `<p style="color:#64748b;font-size:14px;">Нет отзывов по выбранным фильтрам</p>`;
      return;
    }
    container.innerHTML = filtered.map(r => `
      <div class="review-card ${r.rating <= 2 ? "critical" : ""}">
        <div class="head">
          <span class="name">${escapeHtml(r.name)}</span>
          <span class="rating">${ratingStars(r.rating)}</span>
        </div>
        <div class="meta">${r.date}</div>
        <div class="text">${escapeHtml(r.text)}</div>
        <span class="cat">${escapeHtml(r.category)}</span>
      </div>
    `).join("");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  document.getElementById("filterRating").addEventListener("change", renderList);
  document.getElementById("filterCategory").addEventListener("change", renderList);
});