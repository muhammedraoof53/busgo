import java.util.*;

/**
 * BusGo Reservation System - Java Console Demo
 * ------------------------------------------------
 * A single-file, standalone Java program (no server, no external API)
 * that mirrors the booking logic used by the website (see js/booking.js
 * and js/auth.js). Run it directly from the command line to simulate
 * user registration, login, bus search, and seat booking in-memory.
 *
 * Compile: javac App.java
 * Run:     java App
 */
public class App {

    // ---------- Data models ----------
    static class User {
        String name, email, password;
        User(String name, String email, String password) {
            this.name = name;
            this.email = email;
            this.password = password;
        }
    }

    static class Bus {
        String id, operator, type, from, to, date, departure, arrival;
        int price, totalSeats;
        Set<Integer> bookedSeats = new HashSet<>();

        Bus(String id, String operator, String type, String from, String to,
            String date, String departure, String arrival, int price, int totalSeats) {
            this.id = id;
            this.operator = operator;
            this.type = type;
            this.from = from;
            this.to = to;
            this.date = date;
            this.departure = departure;
            this.arrival = arrival;
            this.price = price;
            this.totalSeats = totalSeats;
        }

        int seatsLeft() {
            return totalSeats - bookedSeats.size();
        }
    }

    static class Booking {
        String id, userEmail, busId;
        List<Integer> seats;
        int total;

        Booking(String id, String userEmail, String busId, List<Integer> seats, int total) {
            this.id = id;
            this.userEmail = userEmail;
            this.busId = busId;
            this.seats = seats;
            this.total = total;
        }
    }

    // ---------- In-memory "database" ----------
    static Map<String, User> users = new HashMap<>();
    static Map<String, Bus> buses = new LinkedHashMap<>();
    static List<Booking> bookings = new ArrayList<>();
    static User loggedInUser = null;
    static Scanner scanner = new Scanner(System.in);

    public static void main(String[] args) {
        seedBuses();
        System.out.println("=========================================");
        System.out.println("   Welcome to BusGo Reservation System");
        System.out.println("=========================================");

        boolean running = true;
        while (running) {
            if (loggedInUser == null) {
                running = showAuthMenu();
            } else {
                running = showMainMenu();
            }
        }
        System.out.println("Thank you for using BusGo. Safe travels!");
    }

    // ---------- Seed some demo buses ----------
    static void seedBuses() {
        addBus("B1", "GreenLine Express", "AC Sleeper", "New York", "Boston", "2026-07-20", "08:00", "12:00", 1200, 32);
        addBus("B2", "SwiftBus Travels", "AC Seater", "New York", "Boston", "2026-07-20", "14:00", "18:00", 950, 32);
        addBus("B3", "RoyalCoach", "Volvo Multi-Axle", "Chicago", "Denver", "2026-07-21", "06:00", "15:00", 2100, 32);
        addBus("B4", "MetroLink", "Non-AC Seater", "Los Angeles", "San Francisco", "2026-07-22", "09:00", "14:00", 800, 32);
    }

    static void addBus(String id, String operator, String type, String from, String to,
                        String date, String dep, String arr, int price, int seats) {
        buses.put(id, new Bus(id, operator, type, from, to, date, dep, arr, price, seats));
    }

    // ---------- Auth menu ----------
    static boolean showAuthMenu() {
        System.out.println("\n1. Register\n2. Login\n3. Exit");
        System.out.print("Choose an option: ");
        String choice = scanner.nextLine().trim();

        switch (choice) {
            case "1": register(); break;
            case "2": login(); break;
            case "3": return false;
            default: System.out.println("Invalid option.");
        }
        return true;
    }

    static void register() {
        System.out.print("Full name: ");
        String name = scanner.nextLine().trim();
        System.out.print("Email: ");
        String email = scanner.nextLine().trim().toLowerCase();
        System.out.print("Password (min 6 chars): ");
        String password = scanner.nextLine();

        if (password.length() < 6) {
            System.out.println("Error: password must be at least 6 characters.");
            return;
        }
        if (users.containsKey(email)) {
            System.out.println("Error: an account with this email already exists.");
            return;
        }
        users.put(email, new User(name, email, password));
        System.out.println("Account created successfully. Please log in.");
    }

    static void login() {
        System.out.print("Email: ");
        String email = scanner.nextLine().trim().toLowerCase();
        System.out.print("Password: ");
        String password = scanner.nextLine();

        User user = users.get(email);
        if (user == null || !user.password.equals(password)) {
            System.out.println("Invalid email or password.");
            return;
        }
        loggedInUser = user;
        System.out.println("Welcome back, " + user.name + "!");
    }

    // ---------- Main menu (after login) ----------
    static boolean showMainMenu() {
        System.out.println("\n--- Hi " + loggedInUser.name + " ---");
        System.out.println("1. Search Buses\n2. My Bookings\n3. Logout\n4. Exit");
        System.out.print("Choose an option: ");
        String choice = scanner.nextLine().trim();

        switch (choice) {
            case "1": searchBuses(); break;
            case "2": showMyBookings(); break;
            case "3": loggedInUser = null; System.out.println("Logged out."); break;
            case "4": return false;
            default: System.out.println("Invalid option.");
        }
        return true;
    }

    static void searchBuses() {
        System.out.print("From city: ");
        String from = scanner.nextLine().trim();
        System.out.print("To city: ");
        String to = scanner.nextLine().trim();

        List<Bus> matches = new ArrayList<>();
        for (Bus b : buses.values()) {
            if (b.from.equalsIgnoreCase(from) && b.to.equalsIgnoreCase(to)) {
                matches.add(b);
            }
        }

        if (matches.isEmpty()) {
            System.out.println("No buses found for this route. Try: New York->Boston, Chicago->Denver, Los Angeles->San Francisco");
            return;
        }

        System.out.println("\nAvailable buses:");
        for (int i = 0; i < matches.size(); i++) {
            Bus b = matches.get(i);
            System.out.printf("%d. %s [%s] %s -> %s | %s - %s | $%d | %d seats left%n",
                i + 1, b.operator, b.type, b.from, b.to, b.departure, b.arrival, b.price, b.seatsLeft());
        }

        System.out.print("Select a bus number to book (or 0 to cancel): ");
        int sel;
        try {
            sel = Integer.parseInt(scanner.nextLine().trim());
        } catch (NumberFormatException e) {
            System.out.println("Invalid input.");
            return;
        }
        if (sel < 1 || sel > matches.size()) return;

        bookBus(matches.get(sel - 1));
    }

    static void bookBus(Bus bus) {
        System.out.println("Seats booked so far: " + bus.bookedSeats);
        System.out.print("Enter seat numbers to book, comma-separated (1-" + bus.totalSeats + "): ");
        String input = scanner.nextLine().trim();

        List<Integer> requested = new ArrayList<>();
        try {
            for (String part : input.split(",")) {
                int seat = Integer.parseInt(part.trim());
                if (seat < 1 || seat > bus.totalSeats) {
                    System.out.println("Seat " + seat + " is out of range.");
                    return;
                }
                if (bus.bookedSeats.contains(seat)) {
                    System.out.println("Seat " + seat + " is already booked.");
                    return;
                }
                requested.add(seat);
            }
        } catch (NumberFormatException e) {
            System.out.println("Invalid seat input.");
            return;
        }

        if (requested.isEmpty()) {
            System.out.println("No seats selected.");
            return;
        }

        bus.bookedSeats.addAll(requested);
        int total = requested.size() * bus.price;
        String bookingId = "BK" + System.currentTimeMillis();
        bookings.add(new Booking(bookingId, loggedInUser.email, bus.id, requested, total));

        System.out.println("Booking confirmed! ID: " + bookingId + " | Seats: " + requested + " | Total: $" + total);
    }

    static void showMyBookings() {
        System.out.println("\n--- My Bookings ---");
        boolean any = false;
        for (Booking b : bookings) {
            if (b.userEmail.equals(loggedInUser.email)) {
                Bus bus = buses.get(b.busId);
                System.out.printf("ID: %s | %s | %s -> %s | Seats: %s | Total: $%d%n",
                    b.id, bus.operator, bus.from, bus.to, b.seats, b.total);
                any = true;
            }
        }
        if (!any) System.out.println("You have no bookings yet.");
    }
}
