// ДИКИЙ БЕРЕГ — интерактивность страницы

document.addEventListener("DOMContentLoaded", () => {
  // Мобильное меню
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

  // Плавное появление элементов при прокрутке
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

  // Интерактивный подбор услуги по выбору гостя
  const recommendButton = document.getElementById("recommendButton");
  const selectorResult = document.getElementById("selectorResult");
  const stayType = document.getElementById("stayType");

  const recommendedServices = {
    parking: {
      value: "Стоянка легкового автомобиля",
      text: "Вам подойдёт автостоянка. Для легкового автомобиля тариф — 150 ₽/сутки, первый час бесплатно. Для прицепа, грузового автомобиля и автокемпера действуют отдельные тарифы."
    },
    own: {
      value: "Место для своей палатки",
      text: "Вы выбрали место для собственной палатки — 200 ₽/сутки. Палатку и личное снаряжение привозите с собой."
    },
    rent: {
      value: "Аренда четырёхместной палатки с местом",
      text: "Подойдёт аренда нашей четырёхместной палатки вместе с местом — 500 ₽/сутки. Палатку отдельно привозить не нужно."
    }
  };

  if (recommendButton && selectorResult && stayType) {
    recommendButton.addEventListener("click", () => {
      const format = document.querySelector('input[name="format"]:checked')?.value || "parking";
      const party = document.querySelector('input[name="party"]:checked')?.value || "1-2";
      const extra = document.querySelector('input[name="extra"]:checked')?.value || "fire";
      const recommendation = recommendedServices[format];
      const extras = {
        fire: "Дополнительно можно арендовать мангал, шампуры и решётки — 100 ₽/час.",
        gazebo: "Аренда большой беседки начинается от 6 000 ₽/сутки.",
        games: "Настольные игры предоставляются бесплатно."
      };
      selectorResult.textContent = `${recommendation.text} Вы указали: ${party} гостей. ${extras[extra]}`;
      stayType.value = recommendation.value;
    });
  }

  // Карточки размещения подставляют услугу в форму
  document.querySelectorAll(".choose-stay").forEach(link => {
    link.addEventListener("click", () => {
      if (stayType) stayType.value = link.dataset.stay || "";
    });
  });

  // Даты: выезд должен быть позже заезда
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

  // Демонстрационная форма. Для реального сайта подключите отправку заявки администратору.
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
      formMessage.textContent = `Спасибо, ${guestName}! Заявка на услугу «${service}» заполнена. Это демонстрационная форма: отправка данных администратору пока не подключена.`;
      bookingForm.reset();
      if (arrival && departure) {
        arrival.min = localToday;
        departure.min = localToday;
      }
    });
  }
});
