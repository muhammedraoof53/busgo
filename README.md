# 🚌 BusGo — Bus Ticket Reservation System

A simple, attractive, fully static bus ticket reservation website with a login system, bus search, seat selection, and booking management — plus a standalone Java console program that mirrors the same reservation logic.

## Features
- 🔐 Login & Signup (client-side, stored in browser `localStorage`)
- 🔍 Search buses by city and date
- 💺 Interactive seat map for selecting seats
- 🎫 Booking confirmation and "My Bookings" page with cancellation
- 📱 Responsive, modern UI
- ☕ Standalone `App.java` console program with the equivalent logic (register/login/search/book), runnable independently with no server or API

## Project Structure
```
bus-reservation/
├── index.html          # Login page
├── register.html       # Sign up page
├── dashboard.html       # Search + book buses
├── my-bookings.html     # View/cancel bookings
├── css/
│   └── style.css
├── js/
│   ├── auth.js          # Login/signup/session logic
│   ├── data.js           # Demo city & bus data generator
│   ├── booking.js        # Search + seat selection + booking
│   └── mybookings.js     # Bookings list logic
└── java/
    └── App.java          # Standalone Java console demo (no server)
```

## How to Run the Website
This is a pure static site — no build step, no server required.

1. Download/clone this repo.
2. Open `index.html` directly in your browser (or use a simple static file server / GitHub Pages).
3. Register a new account, then log in.
4. Search buses, select seats, and confirm your booking.

All data (users and bookings) is stored locally in your browser via `localStorage`, so it persists between visits on the same browser but isn't shared across devices.

### Deploying on GitHub Pages
1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Set the source branch to `main` and folder to `/ (root)`.
4. Your site will be live at `https://<username>.github.io/<repo-name>/`.

## How to Run the Java Console Demo
The `java/App.java` file is a self-contained demonstration of the same reservation logic (registration, login, searching buses, booking seats) as a command-line program. It does **not** connect to the website — it's an independent, in-memory demo you can run separately.

```bash
cd java
javac App.java
java App
```

Follow the on-screen menu to register, log in, search routes (try `New York` → `Boston`), and book seats.

## Notes
- No backend server or external API is used anywhere in this project — everything runs entirely in the browser (HTML/CSS/JS) or as a standalone local Java program.
- Bus listings on the website are generated deterministically per route/date for demo purposes.
