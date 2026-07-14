// Handles search, seat selection, and booking confirmation on dashboard.html

const BOOKINGS_KEY = "busgo_bookings";

function getBookings() {
  return JSON.parse(localStorage.getItem(BOOKINGS_KEY) || "[]");
}

function saveBookings(bookings) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type}`;
  setTimeout(() => toast.classList.add("hidden"), 2800);
}

// ---------- POPULATE CITY DROPDOWNS ----------
const fromSelect = document.getElementById("fromCity");
const toSelect = document.getElementById("toCity");

if (fromSelect && toSelect) {
  CITIES.forEach((city) => {
    fromSelect.innerHTML += `<option value="${city}">${city}</option>`;
    toSelect.innerHTML += `<option value="${city}">${city}</option>`;
  });
  fromSelect.value = CITIES[0];
  toSelect.value = CITIES[1];

  const dateInput = document.getElementById("journeyDate");
  const today = new Date().toISOString().split("T")[0];
  dateInput.min = today;
  dateInput.value = today;
}

let currentBuses = [];
let selectedBus = null;
let selectedSeats = [];

// ---------- SEARCH ----------
const searchForm = document.getElementById("searchForm");
if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    runSearch();
  });
  // Run an initial search on page load for convenience
  window.addEventListener("DOMContentLoaded", runSearch);
}

function runSearch() {
  const from = fromSelect.value;
  const to = toSelect.value;
  const date = document.getElementById("journeyDate").value;
  const resultsEl = document.getElementById("busResults");

  if (from === to) {
    resultsEl.innerHTML = `<div class="empty-state">Please select two different cities.</div>`;
    return;
  }

  currentBuses = generateBuses(from, to, date);
  renderBuses();
}

function renderBuses() {
  const resultsEl = document.getElementById("busResults");
  const bookings = getBookings();

  if (currentBuses.length === 0) {
    resultsEl.innerHTML = `<div class="empty-state">No buses found for this route.</div>`;
    return;
  }

  resultsEl.innerHTML = currentBuses.map((bus) => {
    const bookedSet = getBookedSeatsForBus(bus);
    // Also account for seats booked live in this demo session
    const liveBooked = bookings.filter(b => b.busId === bus.id).flatMap(b => b.seats);
    const seatsTaken = bookedSet.size + liveBooked.length;
    const seatsLeft = Math.max(bus.totalSeats - seatsTaken, 0);

    return `
      <div class="bus-card">
        <div class="bus-info">
          <h3>${bus.operator}</h3>
          <div class="route">${bus.from} → ${bus.to} · ${bus.date}</div>
          <div class="bus-tags"><span>${bus.type}</span><span>${bus.duration}</span></div>
        </div>
        <div class="bus-time">
          <div class="time">${bus.departure}</div>
          <div class="label">Departure</div>
        </div>
        <div class="bus-time">
          <div class="time">${bus.arrival}</div>
          <div class="label">Arrival</div>
        </div>
        <div class="bus-price">
          <div class="amount">₹${bus.price}</div>
          <div class="seats-left">${seatsLeft > 0 ? seatsLeft + " seats left" : "Sold out"}</div>
          <button class="btn-primary" ${seatsLeft === 0 ? "disabled" : ""} onclick="openSeatModal('${bus.id}')">Select Seats</button>
        </div>
      </div>
    `;
  }).join("");
}

// ---------- SEAT MODAL ----------
const seatModal = document.getElementById("seatModal");
const closeModalBtn = document.getElementById("closeModal");

function openSeatModal(busId) {
  selectedBus = currentBuses.find((b) => b.id === busId);
  selectedSeats = [];

  document.getElementById("modalBusName").textContent = selectedBus.operator;
  document.getElementById("modalRoute").textContent =
    `${selectedBus.from} → ${selectedBus.to} · ${selectedBus.date} · ${selectedBus.departure}`;

  renderSeatGrid();
  updateSelectionSummary();
  seatModal.classList.remove("hidden");
}

function renderSeatGrid() {
  const bookedSet = getBookedSeatsForBus(selectedBus);
  const bookings = getBookings();
  const liveBooked = new Set(bookings.filter(b => b.busId === selectedBus.id).flatMap(b => b.seats));

  const grid = document.getElementById("seatGrid");
  let html = "";
  for (let i = 1; i <= selectedBus.totalSeats; i++) {
    const isBooked = bookedSet.has(i) || liveBooked.has(i);
    const isSelected = selectedSeats.includes(i);
    const cls = isBooked ? "booked" : isSelected ? "selected" : "";
    html += `<div class="seat ${cls}" data-seat="${i}" onclick="${isBooked ? "" : `toggleSeat(${i})`}">${i}</div>`;
  }
  grid.innerHTML = html;
}

function toggleSeat(seatNum) {
  const idx = selectedSeats.indexOf(seatNum);
  if (idx > -1) {
    selectedSeats.splice(idx, 1);
  } else {
    if (selectedSeats.length >= 6) {
      showToast("You can select up to 6 seats at a time.", "error");
      return;
    }
    selectedSeats.push(seatNum);
  }
  renderSeatGrid();
  updateSelectionSummary();
}

function updateSelectionSummary() {
  const textEl = document.getElementById("selectedSeatsText");
  const totalEl = document.getElementById("totalPrice");
  textEl.textContent = selectedSeats.length ? selectedSeats.sort((a,b)=>a-b).join(", ") : "None";
  totalEl.textContent = selectedSeats.length * (selectedBus?.price || 0);
}

closeModalBtn?.addEventListener("click", () => seatModal.classList.add("hidden"));
seatModal?.addEventListener("click", (e) => {
  if (e.target === seatModal) seatModal.classList.add("hidden");
});

// ---------- CONFIRM BOOKING ----------
document.getElementById("confirmBooking")?.addEventListener("click", () => {
  if (selectedSeats.length === 0) {
    showToast("Please select at least one seat.", "error");
    return;
  }

  const session = getSession();
  const bookings = getBookings();

  const newBooking = {
    id: "BK" + Date.now(),
    userEmail: session.email,
    busId: selectedBus.id,
    operator: selectedBus.operator,
    from: selectedBus.from,
    to: selectedBus.to,
    date: selectedBus.date,
    departure: selectedBus.departure,
    arrival: selectedBus.arrival,
    seats: [...selectedSeats],
    pricePerSeat: selectedBus.price,
    total: selectedSeats.length * selectedBus.price,
    status: "Confirmed",
    bookedAt: new Date().toISOString()
  };

  bookings.push(newBooking);
  saveBookings(bookings);

  seatModal.classList.add("hidden");
  showToast(`Booking confirmed! ${selectedSeats.length} seat(s) reserved.`, "success");
  renderBuses();
});
