// Static demo data for cities and buses.
// In a real deployment this would come from the Java backend / database.

const CITIES = [
  "New York", "Boston", "Washington DC", "Philadelphia",
  "Chicago", "Los Angeles", "San Francisco", "Seattle",
  "Miami", "Atlanta", "Dallas", "Denver"
];

const BUS_OPERATORS = [
  "GreenLine Express", "SwiftBus Travels", "RoyalCoach", "MetroLink",
  "StarBus Deluxe", "CityHopper", "BlueSky Travels", "ExpressWay Bus"
];

const BUS_TYPES = ["AC Sleeper", "AC Seater", "Non-AC Seater", "Volvo Multi-Axle"];

// Deterministic pseudo-random generator so results are stable per route+date
function seededRandom(seed) {
  let x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

function hashStr(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function generateBuses(fromCity, toCity, date) {
  const seedBase = hashStr(fromCity + toCity + date);
  const count = 4 + Math.floor(seededRandom(seedBase) * 4); // 4-7 buses
  const buses = [];

  for (let i = 0; i < count; i++) {
    const seed = seedBase + i * 17;
    const operator = BUS_OPERATORS[Math.floor(seededRandom(seed) * BUS_OPERATORS.length)];
    const type = BUS_TYPES[Math.floor(seededRandom(seed + 1) * BUS_TYPES.length)];
    const startHour = 5 + Math.floor(seededRandom(seed + 2) * 18);
    const duration = 3 + Math.floor(seededRandom(seed + 3) * 8);
    const endHour = (startHour + duration) % 24;
    const price = 800 + Math.floor(seededRandom(seed + 4) * 2200);
    const totalSeats = 32;
    const bookedCount = Math.floor(seededRandom(seed + 5) * 20);

    buses.push({
      id: `${fromCity}-${toCity}-${date}-${i}`.replace(/\s+/g, ""),
      operator,
      type,
      from: fromCity,
      to: toCity,
      date,
      departure: `${String(startHour).padStart(2, "0")}:00`,
      arrival: `${String(endHour).padStart(2, "0")}:00`,
      duration: `${duration}h`,
      price,
      totalSeats,
      bookedSeatsCount: bookedCount
    });
  }
  return buses;
}

// Returns a stable, deterministic set of already-booked seat numbers for a bus
function getBookedSeatsForBus(bus) {
  const seed = hashStr(bus.id);
  const booked = new Set();
  let i = 0;
  while (booked.size < bus.bookedSeatsCount) {
    const seatNum = 1 + Math.floor(seededRandom(seed + i * 3) * bus.totalSeats);
    booked.add(seatNum);
    i++;
  }
  return booked;
}
