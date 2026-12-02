import type { Race } from "../types/race";

// Curated by hand — not fetched from a live API
// Dates are DD-MM-YY. Multi-day races use their first day.
// A few source listings only gave a month, no exact day — those are marked
// "(day unknown)" and default to the 1st rather than inventing a real date.
export const races: Race[] = [
  {
    id: "half-marathon-des-sables-fuerteventura",
    name: "Half Marathon des Sables Fuerteventura",
    date: "19-09-26",
    location: "Fuerteventura, Canary Islands",
    distances: ["Half Marathon"],
  },
  {
    id: "wop-challenge-bilbao-bizkaia",
    name: "WOP Challenge Bilbao-Bizkaia",
    date: "24-10-26",
    location: "Bilbao",
    distances: [],
  },
  {
    id: "15k-san-sebastian",
    name: "15k San Sebastián",
    date: "25-10-26",
    location: "San Sebastián, Basque Country",
    distances: ["15K"],
  },
  {
    id: "palma-marathon-mallorca",
    name: "Palma Marathon Mallorca",
    date: "18-10-26",
    location: "Palma de Mallorca, Balearic Islands",
    distances: ["10K", "Half Marathon", "Marathon"],
  },
  {
    id: "valencia-half-marathon",
    name: "Valencia Half Marathon",
    date: "25-10-26",
    location: "Valencia, Comunidad Valenciana",
    distances: ["Half Marathon"],
  },
  {
    id: "malaga-marathon",
    name: "Generali Maratón Málaga",
    date: "08-11-26",
    location: "Málaga, Andalusia",
    distances: ["Half Marathon", "Marathon"],
  },
  {
    id: "santa-cruz-tenerife-half-marathon",
    name: "Media Maratón Internacional Santa Cruz de Tenerife",
    date: "15-11-26",
    location: "Santa Cruz de Tenerife, Canary Islands",
    distances: ["8K", "Half Marathon"],
  },
  {
    id: "lanzarote-marathon",
    name: "Lanzarote International Marathon",
    date: "05-12-26",
    location: "Arrecife, Canary Islands",
    distances: ["5K", "10K", "Half Marathon", "Marathon"],
  },
  {
    id: "valencia-marathon",
    name: "Valencia Marathon",
    date: "05-12-26", // runs 5-6 Dec; first day
    location: "Valencia, Comunidad Valenciana",
    distances: ["5K", "Half Marathon", "Marathon"],
  },
  {
    id: "murcia-marathon",
    name: "Murcia Maratón",
    date: "07-02-27",
    location: "Murcia",
    distances: ["10K", "Half Marathon", "Marathon"],
  },
  {
    id: "barcelona-half-marathon",
    name: "eDreams Mitja Marató de Barcelona",
    date: "14-02-27",
    location: "Barcelona, Catalonia",
    distances: ["Half Marathon"],
  },
  {
    id: "sevilla-marathon",
    name: "Sevilla Marathon",
    date: "21-02-27",
    location: "Sevilla, Andalusia",
    distances: ["5K", "Marathon"],
  },
  {
    id: "barcelona-marathon",
    name: "Zurich Marató de Barcelona",
    date: "14-03-27",
    location: "Barcelona, Catalonia",
    distances: ["Marathon"],
  },
  {
    id: "madrid-rock-n-roll",
    name: "Zurich Rock 'n' Roll Running Series - Madrid",
    date: "25-04-27",
    location: "Madrid, Comunidad de Madrid",
    distances: ["10K", "Half Marathon", "Marathon"],
  },
];
