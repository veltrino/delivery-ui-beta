const floorSelect = document.getElementById("floor-select");
const floorDisplay = document.getElementById("floor-display");

const infoToggle = document.getElementById("info-toggle");
const infoDrawer = document.getElementById("info-drawer");
const wordSelect = document.getElementById("word-select");

// Custom dropdown elements
const custom = document.getElementById("custom-select");
const trigger = custom.querySelector(".select-trigger");
const label = custom.querySelector(".selected-label");
const menu = custom.querySelector(".select-menu");
const menuOptions = menu.querySelectorAll("button");

// Restore previously selected floor
const lastFloor = localStorage.getItem("lastFloor");

if (lastFloor !== null) {
  floorDisplay.textContent = lastFloor;
  floorSelect.value = lastFloor;
}

// Restore previously selected word by index
const lastWordIndex = localStorage.getItem("lastWordIndex");

if (
  lastWordIndex !== null &&
  Number(lastWordIndex) >= 0 &&
  Number(lastWordIndex) < wordSelect.options.length
) {
  wordSelect.selectedIndex = Number(lastWordIndex);
}

// Synchronize custom dropdown with native select
function updateCustomSelect() {
  const index = wordSelect.selectedIndex;
  const word = wordSelect.options[index].textContent.trim();
  const isLongWord = word.length > 8;

  label.textContent = word;

  label.classList.toggle("long-word", isLongWord);

  // Dynamically add or remove the ID
  document.querySelector(".floors-container").id = isLongWord
    ? "floors-container"
    : "";

  menuOptions.forEach((option) => {
    const selected = Number(option.dataset.index) === index;
    option.setAttribute("aria-selected", String(selected));
  });
}

// Initialize custom dropdown
updateCustomSelect();

// Save and display selected floor
floorSelect.addEventListener("change", () => {
  const floor = floorSelect.value;

  floorDisplay.textContent = floor;

  localStorage.setItem("lastFloor", floor);
});

// Toggle additional information drawer
infoToggle.addEventListener("click", () => {
  const isOpen = infoDrawer.classList.toggle("active");

  infoToggle.classList.toggle("when-expanded");

  infoToggle.setAttribute("aria-expanded", isOpen);
});

// Open and close custom dropdown
trigger.addEventListener("click", () => {
  const isOpen = !menu.hidden;

  menu.hidden = isOpen;

  trigger.setAttribute("aria-expanded", String(!isOpen));
});

// Select an option
menuOptions.forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.index);

    wordSelect.selectedIndex = index;

    updateCustomSelect();

    // Trigger existing word-selection logic
    wordSelect.dispatchEvent(new Event("change", { bubbles: true }));

    menu.hidden = true;

    trigger.setAttribute("aria-expanded", "false");
  });
});

// Close dropdown when clicking outside
document.addEventListener("click", (event) => {
  if (!custom.contains(event.target)) {
    menu.hidden = true;

    trigger.setAttribute("aria-expanded", "false");
  }
});

// Close dropdown with Escape
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    menu.hidden = true;

    trigger.setAttribute("aria-expanded", "false");

    trigger.focus();
  }
});

// Save selected word index independently
wordSelect.addEventListener("change", () => {
  localStorage.setItem("lastWordIndex", wordSelect.selectedIndex);
});
