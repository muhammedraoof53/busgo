// Renders and manages the logged-in user's bookings

function getBookingsFor(email) {
  const all = JSON.parse(localStorage.getItem("busgo_bookings") || "[]");
  return all.filter((b) => b.userEmail === email);
}

function removeBooking(id) {
  const all = JSON.parse(localStorage.getItem("busgo_bookings") || "[]");
  const updated = all.filter((b) => b.id !== id);
  localStorage.setItem("busgo_bookings", JSON.stringify(updated));
}

function showToast(message, type = "success") {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `toast ${type}`;
  setTimeout(() => toast.classList.add("hidden"), 2800);
}

function renderBookings() {
  const session = getSession();
  if (!session) return;

  const listEl = document.getElementById("bookingsList");
  const emptyEl = document.getElementById("noBookings");
  const bookings = getBookingsFor(session.email).sort(
    (a, b) => new Date(b.bookedAt) - new Date(a.bookedAt)
  );

  if (bookings.length === 0) {
    listEl.innerHTML = "";
    emptyEl.classList.remove("hidden");
    return;
  }

  emptyEl.classList.add("hidden");
  listEl.innerHTML = bookings.map((b) => `
    <div class="booking-card">
      <div>
        <h3>${b.operator}</h3>
        <div class="booking-meta">
          ${b.from} → ${b.to} · ${b.date}<br>
          Departure ${b.departure} · Arrival ${b.arrival}<br>
          Seats: ${b.seats.sort((x,y)=>x-y).join(", ")} · Total: ₹${b.total}<br>
          Booking ID: ${b.id}
        </div>
      </div>
      <div class="booking-status">${b.status}</div>
      <button class="cancel-btn" onclick="cancelBooking('${b.id}')">Cancel</button>
    </div>
  `).join("");
}

function cancelBooking(id) {
  removeBooking(id);
  showToast("Booking cancelled.", "success");
  renderBookings();
}

window.addEventListener("DOMContentLoaded", renderBookings);
