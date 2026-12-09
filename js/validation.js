document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("reviewForm");
  const stars = document.querySelectorAll("#stars span");
  const ratingInput = document.getElementById("rating");
  const successMsg = document.getElementById("successMsg");

  // Установка даты по умолчанию (сегодня)
  document.getElementById("date").value = new Date().toISOString().split("T")[0];

  // Выбор звёзд
  stars.forEach(star => {
    star.addEventListener("click", () => {
      const value = parseInt(star.dataset.value);
      ratingInput.value = value;
      updateStars(value);
      clearError("err-rating");
    });
  });

  function updateStars(value) {
    stars.forEach(s => {
      s.classList.toggle("active", parseInt(s.dataset.value) <= value);
    });
  }

  function clearError(id) {
    document.getElementById(id).textContent = "";
  }

  function setError(id, msg) {
    document.getElementById(id).textContent = msg;
  }

  // Валидация
  function validate(data) {
    let valid = true;
    clearError("err-name"); clearError("err-date");
    clearError("err-category"); clearError("err-text");
    clearError("err-rating");

    if (!data.name || data.name.trim().length < 2) {
      setError("err-name", "Введите имя (минимум 2 символа)"); valid = false;
    }
    if (!data.date) {
      setError("err-date", "Укажите дату"); valid = false;
    } else {
      const today = new Date().toISOString().split("T")[0];
      if (data.date > today) {
        setError("err-date", "Дата не может быть в будущем"); valid = false;
      }
    }
    if (!data.category) {
      setError("err-category", "Выберите категорию"); valid = false;
    }
    if (!data.text || data.text.trim().length < 5) {
      setError("err-text", "Введите текст отзыва (минимум 5 символов)"); valid = false;
    }
    if (!data.rating || data.rating < 1 || data.rating > 5) {
      setError("err-rating", "Поставьте оценку от 1 до 5"); valid = false;
    }
    return valid;
  }

  // Отправка
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    successMsg.textContent = "";

    const data = {
      name: document.getElementById("name").value.trim(),
      date: document.getElementById("date").value,
      category: document.getElementById("category").value,
      text: document.getElementById("text").value.trim(),
      rating: parseInt(ratingInput.value)
    };

    if (!validate(data)) return;

    try {
      const response = await fetch("php/save_review.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await response.json();

      if (result.success) {
        successMsg.textContent = "Спасибо! Ваш отзыв отправлен.";
        form.reset();
        ratingInput.value = 0;
        updateStars(0);
        document.getElementById("date").value = new Date().toISOString().split("T")[0];
      } else {
        successMsg.textContent = "Ошибка: " + (result.error || "попробуйте позже");
        successMsg.style.color = "#dc2626";
      }
    } catch (err) {
      successMsg.textContent = "Ошибка сети. Проверьте, запущен ли сервер.";
      successMsg.style.color = "#dc2626";
    }
  });
});