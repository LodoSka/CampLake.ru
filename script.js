// CampLake — интерактивность страницы

document.addEventListener("DOMContentLoaded", () => {
  // Мобильное меню.
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");

  if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mainNav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.textContent = isOpen ? "×" : "☰";
    });

    mainNav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mainNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
      });
    });
  }

  // Плавное появление элементов при прокрутке.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // В бронировании доступны только три основных варианта.
  const recommendButton = document.getElementById("recommendButton");
  const selectorResult = document.getElementById("selectorResult");
  const stayType = document.getElementById("stayType");

  const mainOffers = {
    parking: {
      value: "Автостоянка",
      text: "Основной вариант — автостоянка. Тариф зависит от типа транспорта: от 150 ₽/сутки."
    },
    own: {
      value: "Место для своей палатки",
      text: "Основной вариант — место для собственной палатки, 200 ₽/сутки. Палатку и снаряжение привозите с собой."
    },
    rent: {
      value: "Аренда четырёхместной палатки с местом",
      text: "Основной вариант — аренда четырёхместной палатки вместе с местом, 500 ₽/сутки."
    }
  };

  if (recommendButton && selectorResult && stayType) {
    recommendButton.addEventListener("click", () => {
      const format = document.querySelector('input[name="format"]:checked')?.value || "parking";
      const party = document.querySelector('input[name="party"]:checked')?.value || "1-2";
      const recommendation = mainOffers[format] || mainOffers.parking;
      selectorResult.textContent = `${recommendation.text} Количество гостей: ${party}. Дополнительные услуги согласуются с администратором.`;
      stayType.value = recommendation.value;
    });
  }

  // Карточки основных вариантов автоматически заполняют поле бронирования.
  document.querySelectorAll(".choose-stay").forEach(link => {
    link.addEventListener("click", () => {
      if (stayType) stayType.value = link.dataset.stay || "";
    });
  });

  // Даты: выезд должен быть позже заезда.
  const arrival = document.getElementById("arrival");
  const departure = document.getElementById("departure");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString().slice(0, 10);

  if (arrival && departure) {
    arrival.min = localToday;
    departure.min = localToday;
    arrival.addEventListener("change", () => {
      departure.min = arrival.value || localToday;
      if (departure.value && departure.value <= arrival.value) departure.value = "";
    });
  }

  // Демонстрационная форма. Подключите отправку данных администратору перед запуском.
  const bookingForm = document.getElementById("bookingForm");
  const formMessage = document.getElementById("formMessage");

  if (bookingForm && formMessage) {
    bookingForm.addEventListener("submit", event => {
      event.preventDefault();
      if (!bookingForm.reportValidity()) return;

      if (arrival && departure && arrival.value && departure.value && departure.value <= arrival.value) {
        formMessage.textContent = "Дата выезда должна быть позже даты заезда.";
        return;
      }

      const formData = new FormData(bookingForm);
      const guestName = formData.get("name");
      const service = formData.get("stay");
      const additional = String(formData.get("additional") || "").trim();
      const additionalText = additional
        ? ` Ваши пожелания для согласования: ${additional}.`
        : "";

      formMessage.textContent = `Спасибо, ${guestName}! Вы выбрали: «${service}».${additionalText} Дополнительные услуги и детали согласуются с администратором. Это демонстрационная форма — отправка заявки пока не подключена.`;
      bookingForm.reset();
      if (arrival && departure) {
        arrival.min = localToday;
        departure.min = localToday;
      }
    });
  }
});
