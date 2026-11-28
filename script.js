document.addEventListener("DOMContentLoaded", () => {
  const WHATSAPP_NUMBER = "56935667606";

  const modal = document.querySelector("#booking-modal");
  const form = document.querySelector("#booking-form");
  const serviceSelect = document.querySelector("#service");
  const dateInput = document.querySelector("#date");
  const timeSelect = document.querySelector("#time");
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".navigation");

  if (!modal || !form || !serviceSelect || !dateInput || !timeSelect) {
    console.error(
      "No se encontraron los elementos de reserva. Revisa que index.html tenga los mismos IDs."
    );
    return;
  }

  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();

  function openBooking(serviceName = "") {
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    if (serviceName) {
      const option = [...serviceSelect.options].find(item =>
        item.value.startsWith(serviceName)
      );

      if (option) serviceSelect.value = option.value;
    }

    window.setTimeout(() => serviceSelect.focus(), 100);
  }

  function closeBooking() {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  }

  document.querySelectorAll("[data-open-booking]").forEach(button => {
    button.addEventListener("click", () => openBooking());
  });

  document.querySelectorAll("[data-book-service]").forEach(button => {
    button.addEventListener("click", () => {
      openBooking(button.dataset.bookService);
    });
  });

  const closeButton = document.querySelector(".modal-close");
  if (closeButton) {
    closeButton.addEventListener("click", closeBooking);
  }

  modal.addEventListener("click", event => {
    if (event.target === modal) closeBooking();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) {
      closeBooking();
    }
  });

  if (menuToggle && navigation) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navigation.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  dateInput.min = localDate;

  dateInput.addEventListener("change", () => {
    timeSelect.replaceChildren();
    const note = document.querySelector("#schedule-note");
    if (note) note.textContent = "";

    if (!dateInput.value) {
      timeSelect.add(new Option("Primero selecciona el día", "", true, true));
      return;
    }

    const day = new Date(`${dateInput.value}T12:00:00`).getDay();
    let times = [];

    if (day === 6) times = ["15:00", "17:00"];
    if (day === 0) times = ["16:00", "18:00"];

    timeSelect.add(new Option("Selecciona un horario", "", true, true));

    if (times.length === 0) {
      timeSelect.add(new Option("Consultar disponibilidad", "A consultar"));
      if (note) {
        note.textContent =
          "Los horarios publicados son sábado y domingo. Puedes consultar otro día por WhatsApp.";
      }
      return;
    }

    times.forEach(time => {
      timeSelect.add(new Option(`${time} hrs`, time));
    });

    if (note) {
      note.textContent =
        day === 6
          ? "Horarios publicados para sábado."
          : "Horarios publicados para domingo.";
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const selectedDate = new Date(`${dateInput.value}T12:00:00`);
    const formattedDate = new Intl.DateTimeFormat("es-CL", {
      weekday: "long",
      day: "numeric",
      month: "long"
    }).format(selectedDate);

    const name = document.querySelector("#name")?.value.trim() || "";
    const service = serviceSelect.value;
    const time = timeSelect.value;

    const message = [
      "Hola Emae ✨ Quiero solicitar una hora de depilación con cera.",
      "",
      `Nombre: ${name}`,
      `Servicio: ${service}`,
      `Día: ${formattedDate}`,
      `Horario: ${time}${time === "A consultar" ? "" : " hrs"}`,
      "",
      "¿Me confirman si está disponible?"
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
});