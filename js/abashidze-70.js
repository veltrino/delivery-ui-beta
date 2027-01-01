const orderNumbers = Array.from({ length: 1000 }, (_, index) =>
  String(index).padStart(3, "0")
);

const recipientForm = document.getElementById("recipient-form");
const carousel = document.getElementById("recipient-carousel");

const slides = document.querySelectorAll(".carousel-slide");
const carouselTrack = document.querySelector(".carousel-track");

const entranceInput = document.getElementById("entrance");
const floorInput = document.getElementById("floor");
const apartmentInput = document.getElementById("apartment");
const firstNameInput = document.getElementById("first-name");
const lastNameInput = document.getElementById("last-name");

const previousButton = document.getElementById("previous-slide");
const nextButton = document.getElementById("next-slide");
const slideCounter = document.getElementById("slide-counter");

const suggestions = document.getElementById("recipient-suggestions");
const clearButton = document.getElementById("clear-recipient");

let currentSlide = 0;

// Display recipient information
function displayRecipient(recipient) {
  const { entrance, floor, apartment, firstName, lastName } = recipient;

  // Display information on slides
  document.getElementById("display-entrance").textContent = entrance;
  document.getElementById("display-floor").textContent = floor;
  const apartmentEl = document.getElementById("display-apartment");
  apartmentEl.textContent = apartment;

  if (apartment.length > 6) {
    apartmentEl.classList.add("dont-know");
  }

  const firstNameDisplay = document.getElementById("display-first-name");
  const lastNameDisplay = document.getElementById("display-last-name");

  firstNameDisplay.textContent = firstName;
  lastNameDisplay.textContent = lastName;

  function adjustNameSize(element, name) {
    element.classList.remove(
      "small-name",
      "smaller-name",
      "tiny-name",
      "smallest-name"
    );

    if (name.length > 4) {
      element.classList.add("slightly-smaller");
    }

    if (name.length > 5) {
      element.classList.replace("slightly-smaller", "small-name");
    }

    if (name.length > 7) {
      element.classList.replace("small-name", "smaller-name");
    }

    if (name.length > 9) {
      element.classList.replace("smaller-name", "tiny-name");
    }

    if (name.length > 11) {
      element.classList.replace("tiny-name", "smallest-name");
    }

    if (name.length > 12) {
      element.classList.replace("smallest-name", "smallest-possible");
    }
  }

  adjustNameSize(firstNameDisplay, firstName);
  adjustNameSize(lastNameDisplay, lastName);

  // Enter presentation mode
  document.body.classList.add("presentation-mode");

  recipientForm.hidden = true;
  carousel.hidden = false;

  // Start from first slide
  currentSlide = 0;
  showSlide(currentSlide);
}

// Check localStorage on page load/reload
const lastRecipient = JSON.parse(
  localStorage.getItem("lastRecipient") || "null"
);

if (lastRecipient) {
  displayRecipient(lastRecipient);
}

// Find matching recipients when entrance or floor changes
function findRecipients() {
  const entrance = entranceInput.value;
  const floor = floorInput.value;

  suggestions.innerHTML = "";

  if (!entrance || !floor) return;

  const recipients = JSON.parse(localStorage.getItem("recipients") || "[]");

  const matches = recipients.filter(
    (recipient) => recipient.entrance === entrance && recipient.floor === floor
  );

  matches.forEach((recipient) => {
    const option = document.createElement("div");

    option.classList.add("suggestion");

    // Recipient information
    const recipientName = document.createElement("span");

    recipientName.textContent = `${recipient.firstName} ${recipient.lastName} — Apartment ${recipient.apartment}`;

    // Delete button
    const deleteButton = document.createElement("button");

    deleteButton.type = "button";
    deleteButton.textContent = "×";
    deleteButton.classList.add("delete-recipient");

    // Select recipient
    recipientName.addEventListener("click", () => {
      apartmentInput.value = recipient.apartment;
      firstNameInput.value = recipient.firstName;
      lastNameInput.value = recipient.lastName;

      suggestions.innerHTML = "";
    });

    // Delete recipient from localStorage
    deleteButton.addEventListener("click", (event) => {
      event.stopPropagation();

      const updatedRecipients = JSON.parse(
        localStorage.getItem("recipients") || "[]"
      ).filter(
        (item) =>
          !(
            item.firstName === recipient.firstName &&
            item.lastName === recipient.lastName &&
            item.entrance === recipient.entrance &&
            item.floor === recipient.floor &&
            item.apartment === recipient.apartment
          )
      );

      localStorage.setItem("recipients", JSON.stringify(updatedRecipients));

      // Remove suggestion immediately
      option.remove();
    });

    option.appendChild(recipientName);
    option.appendChild(deleteButton);

    suggestions.appendChild(option);
  });
}

// Listen for entrance and floor changes
entranceInput.addEventListener("change", findRecipients);
floorInput.addEventListener("change", findRecipients);

// Submit recipient information
recipientForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Get form values
  const entrance = entranceInput.value;
  const floor = floorInput.value;
  const apartment = apartmentInput.value;
  const firstName = firstNameInput.value.trim();
  const lastName = lastNameInput.value.trim();

  // Create recipient object
  const recipient = {
    firstName,
    lastName,
    entrance,
    floor,
    apartment,
  };

  // Save recipient to localStorage
  const recipients = JSON.parse(localStorage.getItem("recipients") || "[]");

  // Avoid saving an identical record twice
  const alreadyExists = recipients.some(
    (item) =>
      item.firstName === recipient.firstName &&
      item.lastName === recipient.lastName &&
      item.entrance === recipient.entrance &&
      item.floor === recipient.floor &&
      item.apartment === recipient.apartment
  );

  if (!alreadyExists) {
    recipients.push(recipient);

    localStorage.setItem("recipients", JSON.stringify(recipients));
  }

  // Save as the last submitted recipient
  localStorage.setItem("lastRecipient", JSON.stringify(recipient));

  // Display recipient
  displayRecipient(recipient);
  entranceInput.value = "";
  floorInput.value = "";
  apartmentInput.value = "";
  firstNameInput.value = "";
  lastNameInput.value = "";
});

// Display selected slide
function showSlide(index) {
  carouselTrack.style.transform = `translateX(-${index * 100}%)`;

  // slideCounter.textContent = `${index + 1} / ${slides.length}`;
}

// Previous slide
previousButton.addEventListener("click", () => {
  currentSlide = (currentSlide - 1 + slides.length) % slides.length;

  showSlide(currentSlide);
});

// Next slide
nextButton.addEventListener("click", () => {
  currentSlide = (currentSlide + 1) % slides.length;

  showSlide(currentSlide);
});

// Clear recipient and return to form
clearButton.addEventListener("click", () => {
  localStorage.removeItem("lastRecipient");

  document.body.classList.remove("presentation-mode");

  carousel.hidden = true;
  recipientForm.hidden = false;
});

// Retrieve saved recipients
const retrieveButton = document.getElementById("retrieve-recipients");
const archive = document.getElementById("recipient-archive");
const recipientList = document.getElementById("recipient-list");
const recipientCount = document.getElementById("recipient-count");
const copyButton = document.getElementById("copy-recipients");
const closeArchiveButton = document.getElementById("close-archive");
const copyStatus = document.getElementById("copy-status");

// Format all saved recipients
function retrieveRecipients() {
  const recipients = JSON.parse(localStorage.getItem("recipients") || "[]");

  recipientCount.textContent = `${recipients.length} saved`;

  recipientList.value = recipients
    .map((recipient, index) => {
      return `${index + 1}. ${recipient.firstName} ${recipient.lastName}
Entrance: ${recipient.entrance}
Floor: ${recipient.floor}
Apartment: ${recipient.apartment}`;
    })
    .join("\n\n");

  copyStatus.textContent = "";

  archive.hidden = false;
}

// Open archive
retrieveButton.addEventListener("click", retrieveRecipients);

// Copy all recipients
copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(recipientList.value);

    copyStatus.textContent = "Copied successfully!";
  } catch (error) {
    recipientList.select();
    document.execCommand("copy");

    copyStatus.textContent = "Copied!";
  }
});

// Close archive
closeArchiveButton.addEventListener("click", () => {
  archive.hidden = true;
  copyStatus.textContent = "";
});

// Close with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !archive.hidden) {
    archive.hidden = true;
    copyStatus.textContent = "";
  }
});
