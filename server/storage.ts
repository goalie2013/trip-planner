import { 
  type Trip, type InsertTrip, 
  type Expense, type InsertExpense,
  type Flight, type InsertFlight,
  type Accommodation, type InsertAccommodation,
  type Activity, type InsertActivity,
  type Transportation, type InsertTransportation,
  type TripCity, type InsertTripCity,
  type CityRoute, type InsertCityRoute,
  type TripCollaborator, type InsertTripCollaborator,
  type TripShare, type InsertTripShare
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Trips
  getTrips(): Promise<Trip[]>;
  getTrip(id: string): Promise<Trip | undefined>;
  createTrip(trip: InsertTrip): Promise<Trip>;
  updateTrip(id: string, trip: Partial<InsertTrip>): Promise<Trip | undefined>;
  deleteTrip(id: string): Promise<boolean>;
  
  // Expenses
  getExpenses(tripId: string): Promise<Expense[]>;
  getExpense(id: string): Promise<Expense | undefined>;
  createExpense(expense: InsertExpense): Promise<Expense>;
  updateExpense(id: string, expense: Partial<InsertExpense>): Promise<Expense | undefined>;
  deleteExpense(id: string): Promise<boolean>;
  
  // Flights
  getFlights(tripId: string): Promise<Flight[]>;
  createFlight(flight: InsertFlight): Promise<Flight>;
  selectFlight(id: string): Promise<Flight | undefined>;
  
  // Accommodations
  getAccommodations(tripId: string): Promise<Accommodation[]>;
  createAccommodation(accommodation: InsertAccommodation): Promise<Accommodation>;
  selectAccommodation(id: string): Promise<Accommodation | undefined>;
  
  // Activities
  getActivities(tripId: string): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;
  toggleActivity(id: string): Promise<Activity | undefined>;
  
  // Transportation
  getTransportation(tripId: string): Promise<Transportation[]>;
  createTransportation(transportation: InsertTransportation): Promise<Transportation>;
  toggleTransportation(id: string): Promise<Transportation | undefined>;
  
  // Cities
  getTripCities(tripId: string): Promise<TripCity[]>;
  createTripCity(city: InsertTripCity): Promise<TripCity>;
  updateTripCity(id: string, update: Partial<InsertTripCity>): Promise<TripCity | undefined>;
  deleteTripCity(id: string): Promise<boolean>;
  reorderTripCities(tripId: string, cityIds: string[]): Promise<boolean>;
  
  // City Routes
  getCityRoutes(tripId: string): Promise<CityRoute[]>;
  createCityRoute(route: InsertCityRoute): Promise<CityRoute>;
  toggleCityRoute(id: string): Promise<CityRoute | undefined>;
  deleteCityRoute(id: string): Promise<boolean>;
  
  // Collaborators
  getTripCollaborators(tripId: string): Promise<TripCollaborator[]>;
  createTripCollaborator(collaborator: InsertTripCollaborator): Promise<TripCollaborator>;
  updateTripCollaborator(id: string, update: Partial<InsertTripCollaborator>): Promise<TripCollaborator | undefined>;
  deleteTripCollaborator(id: string): Promise<boolean>;
  
  // Trip Shares
  getTripShares(tripId: string): Promise<TripShare[]>;
  createTripShare(share: InsertTripShare): Promise<TripShare>;
  deactivateTripShare(id: string): Promise<TripShare | undefined>;
}

export class MemStorage implements IStorage {
  private trips: Map<string, Trip> = new Map();
  private expenses: Map<string, Expense> = new Map();
  private flights: Map<string, Flight> = new Map();
  private accommodations: Map<string, Accommodation> = new Map();
  private activities: Map<string, Activity> = new Map();
  private transportation: Map<string, Transportation> = new Map();
  private tripCities: Map<string, TripCity> = new Map();
  private cityRoutes: Map<string, CityRoute> = new Map();
  private tripCollaborators: Map<string, TripCollaborator> = new Map();
  private tripShares: Map<string, TripShare> = new Map();

  constructor() {
    // Initialize with sample data for Tokyo trip
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const tripId = "tokyo-trip-2024";
    
    // Create sample trip
    const sampleTrip: Trip = {
      id: tripId,
      name: "Plan Your Trip to Tokyo",
      destination: "Tokyo, Japan",
      startDate: "2024-03-15",
      endDate: "2024-03-22",
      travelers: 2,
      totalBudget: "3500",
      createdAt: new Date(),
    };
    this.trips.set(tripId, sampleTrip);

    // Sample flights
    const flight1: Flight = {
      id: randomUUID(),
      tripId,
      airline: "United Airlines",
      flightNumber: "UA 838",
      departure: "LAX",
      arrival: "NRT",
      departureTime: "8:15 AM",
      arrivalTime: "3:40 PM +1",
      duration: "14h 25m",
      stops: 1,
      price: "849",
      selected: 0,
    };
    
    const flight2: Flight = {
      id: randomUUID(),
      tripId,
      airline: "Japan Airlines",
      flightNumber: "JL 62",
      departure: "LAX",
      arrival: "NRT",
      departureTime: "11:55 PM",
      arrivalTime: "5:50 AM +2",
      duration: "11h 55m",
      stops: 0,
      price: "1125",
      selected: 0,
    };
    
    this.flights.set(flight1.id, flight1);
    this.flights.set(flight2.id, flight2);

    // Sample accommodations
    const hotel1: Accommodation = {
      id: randomUUID(),
      tripId,
      name: "Park Hyatt Tokyo",
      type: "hotel",
      location: "Shinjuku",
      rating: "5.0",
      pricePerNight: "300",
      totalPrice: "2100",
      imageUrl: "https://images.unsplash.com/photo-1564501049412-61c2a3083791?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=200",
      selected: 0,
    };
    
    const hotel2: Accommodation = {
      id: randomUUID(),
      tripId,
      name: "Capsule Hotel Shinjuku",
      type: "hotel",
      location: "Shinjuku",
      rating: "4.2",
      pricePerNight: "60",
      totalPrice: "420",
      imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=200",
      selected: 0,
    };
    
    this.accommodations.set(hotel1.id, hotel1);
    this.accommodations.set(hotel2.id, hotel2);

    // Sample activities
    const activity1: Activity = {
      id: randomUUID(),
      tripId,
      name: "Tokyo National Museum",
      description: "Art, history, and cultural artifacts",
      price: "12",
      duration: "2-3 hours",
      category: "museum",
      imageUrl: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=150",
      added: 0,
    };
    
    const activity2: Activity = {
      id: randomUUID(),
      tripId,
      name: "Tokyo Skytree",
      description: "Observation deck with city views",
      price: "25",
      duration: "1-2 hours",
      category: "attraction",
      imageUrl: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=150",
      added: 0,
    };
    
    const activity3: Activity = {
      id: randomUUID(),
      tripId,
      name: "Tsukiji Fish Market",
      description: "Fresh sushi and market experience",
      price: "0",
      duration: "Free entry",
      category: "market",
      imageUrl: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=150",
      added: 0,
    };
    
    this.activities.set(activity1.id, activity1);
    this.activities.set(activity2.id, activity2);
    this.activities.set(activity3.id, activity3);

    // Sample transportation
    const transport1: Transportation = {
      id: randomUUID(),
      tripId,
      type: "train",
      name: "7-Day JR Pass",
      description: "Unlimited travel on JR trains",
      price: "280",
      duration: "7 days",
      added: 0,
    };
    
    const transport2: Transportation = {
      id: randomUUID(),
      tripId,
      type: "subway",
      name: "Metro Day Pass",
      description: "Tokyo Metro daily unlimited",
      price: "8",
      duration: "per day",
      added: 0,
    };
    
    const transport3: Transportation = {
      id: randomUUID(),
      tripId,
      type: "taxi",
      name: "Airport Transfer",
      description: "Private taxi to hotel",
      price: "65",
      duration: "one time",
      added: 0,
    };
    
    this.transportation.set(transport1.id, transport1);
    this.transportation.set(transport2.id, transport2);
    this.transportation.set(transport3.id, transport3);

    // Sample expenses
    const expense1: Expense = {
      id: randomUUID(),
      tripId,
      description: "Flight booking",
      amount: "850",
      category: "flights",
      type: "flight",
      metadata: null,
      createdAt: new Date(),
    };
    
    const expense2: Expense = {
      id: randomUUID(),
      tripId,
      description: "Hotel booking",
      amount: "980",
      category: "hotels",
      type: "hotel",
      metadata: null,
      createdAt: new Date(),
    };
    
    const expense3: Expense = {
      id: randomUUID(),
      tripId,
      description: "JR Pass",
      amount: "320",
      category: "transport",
      type: "transport",
      metadata: null,
      createdAt: new Date(),
    };
    
    const expense4: Expense = {
      id: randomUUID(),
      tripId,
      description: "Museum entries",
      amount: "230",
      category: "activities",
      type: "activity",
      metadata: null,
      createdAt: new Date(),
    };
    
    this.expenses.set(expense1.id, expense1);
    this.expenses.set(expense2.id, expense2);
    this.expenses.set(expense3.id, expense3);
    this.expenses.set(expense4.id, expense4);
  }

  // Trip methods
  async getTrips(): Promise<Trip[]> {
    return Array.from(this.trips.values());
  }

  async getTrip(id: string): Promise<Trip | undefined> {
    return this.trips.get(id);
  }

  async createTrip(insertTrip: InsertTrip): Promise<Trip> {
    const id = randomUUID();
    const trip: Trip = { 
      ...insertTrip, 
      id, 
      travelers: insertTrip.travelers || 1,
      createdAt: new Date()
    };
    this.trips.set(id, trip);
    return trip;
  }

  async updateTrip(id: string, update: Partial<InsertTrip>): Promise<Trip | undefined> {
    const trip = this.trips.get(id);
    if (!trip) return undefined;
    
    const updatedTrip = { ...trip, ...update };
    this.trips.set(id, updatedTrip);
    return updatedTrip;
  }

  async deleteTrip(id: string): Promise<boolean> {
    return this.trips.delete(id);
  }

  // Expense methods
  async getExpenses(tripId: string): Promise<Expense[]> {
    return Array.from(this.expenses.values()).filter(expense => expense.tripId === tripId);
  }

  async getExpense(id: string): Promise<Expense | undefined> {
    return this.expenses.get(id);
  }

  async createExpense(insertExpense: InsertExpense): Promise<Expense> {
    const id = randomUUID();
    const expense: Expense = { 
      ...insertExpense, 
      id, 
      type: insertExpense.type || "manual",
      metadata: insertExpense.metadata || null,
      createdAt: new Date()
    };
    this.expenses.set(id, expense);
    return expense;
  }

  async updateExpense(id: string, update: Partial<InsertExpense>): Promise<Expense | undefined> {
    const expense = this.expenses.get(id);
    if (!expense) return undefined;
    
    const updatedExpense = { ...expense, ...update };
    this.expenses.set(id, updatedExpense);
    return updatedExpense;
  }

  async deleteExpense(id: string): Promise<boolean> {
    return this.expenses.delete(id);
  }

  // Flight methods
  async getFlights(tripId: string): Promise<Flight[]> {
    return Array.from(this.flights.values()).filter(flight => flight.tripId === tripId);
  }

  async createFlight(insertFlight: InsertFlight): Promise<Flight> {
    const id = randomUUID();
    const flight: Flight = { 
      ...insertFlight, 
      id,
      selected: insertFlight.selected || 0,
      flightNumber: insertFlight.flightNumber || null,
      stops: insertFlight.stops || 0
    };
    this.flights.set(id, flight);
    return flight;
  }

  async selectFlight(id: string): Promise<Flight | undefined> {
    const flight = this.flights.get(id);
    if (!flight) return undefined;
    
    // Remove existing flight expenses for this trip
    Array.from(this.expenses.values())
      .filter(e => e.tripId === flight.tripId && e.category === 'flights')
      .forEach(e => this.expenses.delete(e.id));
    
    // Deselect other flights for the same trip
    Array.from(this.flights.values())
      .filter(f => f.tripId === flight.tripId)
      .forEach(f => {
        f.selected = 0;
        this.flights.set(f.id, f);
      });
    
    flight.selected = 1;
    this.flights.set(id, flight);
    
    // Create expense entry for selected flight
    const expenseId = randomUUID();
    const expense: Expense = {
      id: expenseId,
      tripId: flight.tripId,
      description: `${flight.airline} flight ${flight.flightNumber || ''}`,
      amount: flight.price,
      category: 'flights',
      type: 'flight',
      metadata: null,
      createdAt: new Date()
    };
    this.expenses.set(expenseId, expense);
    
    return flight;
  }

  // Accommodation methods
  async getAccommodations(tripId: string): Promise<Accommodation[]> {
    return Array.from(this.accommodations.values()).filter(acc => acc.tripId === tripId);
  }

  async createAccommodation(insertAccommodation: InsertAccommodation): Promise<Accommodation> {
    const id = randomUUID();
    const accommodation: Accommodation = { 
      ...insertAccommodation, 
      id,
      selected: insertAccommodation.selected || 0,
      rating: insertAccommodation.rating || null,
      imageUrl: insertAccommodation.imageUrl || null
    };
    this.accommodations.set(id, accommodation);
    return accommodation;
  }

  async selectAccommodation(id: string): Promise<Accommodation | undefined> {
    const accommodation = this.accommodations.get(id);
    if (!accommodation) return undefined;
    
    // Remove existing hotel expenses for this trip
    Array.from(this.expenses.values())
      .filter(e => e.tripId === accommodation.tripId && e.category === 'hotels')
      .forEach(e => this.expenses.delete(e.id));
    
    // Deselect other accommodations for the same trip
    Array.from(this.accommodations.values())
      .filter(a => a.tripId === accommodation.tripId)
      .forEach(a => {
        a.selected = 0;
        this.accommodations.set(a.id, a);
      });
    
    accommodation.selected = 1;
    this.accommodations.set(id, accommodation);
    
    // Create expense entry for selected accommodation
    const expenseId = randomUUID();
    const expense: Expense = {
      id: expenseId,
      tripId: accommodation.tripId,
      description: `${accommodation.name} accommodation`,
      amount: accommodation.totalPrice,
      category: 'hotels',
      type: 'hotel',
      metadata: null,
      createdAt: new Date()
    };
    this.expenses.set(expenseId, expense);
    
    return accommodation;
  }

  // Activity methods
  async getActivities(tripId: string): Promise<Activity[]> {
    return Array.from(this.activities.values()).filter(activity => activity.tripId === tripId);
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = { 
      ...insertActivity, 
      id,
      duration: insertActivity.duration || null,
      description: insertActivity.description || null,
      imageUrl: insertActivity.imageUrl || null,
      added: insertActivity.added || 0
    };
    this.activities.set(id, activity);
    return activity;
  }

  async toggleActivity(id: string): Promise<Activity | undefined> {
    const activity = this.activities.get(id);
    if (!activity) return undefined;
    
    // Find existing expense for this activity
    const existingExpense = Array.from(this.expenses.values())
      .find(e => e.tripId === activity.tripId && e.description.includes(activity.name) && e.type === 'activity');
    
    if (activity.added) {
      // Remove activity and its expense
      activity.added = 0;
      if (existingExpense) {
        this.expenses.delete(existingExpense.id);
      }
    } else {
      // Add activity and create expense
      activity.added = 1;
      if (!existingExpense) {
        const expenseId = randomUUID();
        const expense: Expense = {
          id: expenseId,
          tripId: activity.tripId,
          description: activity.name,
          amount: activity.price,
          category: 'activities',
          type: 'activity',
          metadata: null,
          createdAt: new Date()
        };
        this.expenses.set(expenseId, expense);
      }
    }
    
    this.activities.set(id, activity);
    return activity;
  }

  // Transportation methods
  async getTransportation(tripId: string): Promise<Transportation[]> {
    return Array.from(this.transportation.values()).filter(transport => transport.tripId === tripId);
  }

  async createTransportation(insertTransportation: InsertTransportation): Promise<Transportation> {
    const id = randomUUID();
    const transportation: Transportation = { 
      ...insertTransportation, 
      id,
      duration: insertTransportation.duration || null,
      description: insertTransportation.description || null,
      added: insertTransportation.added || 0
    };
    this.transportation.set(id, transportation);
    return transportation;
  }

  async toggleTransportation(id: string): Promise<Transportation | undefined> {
    const transportation = this.transportation.get(id);
    if (!transportation) return undefined;
    
    // Find existing expense for this transportation
    const existingExpense = Array.from(this.expenses.values())
      .find(e => e.tripId === transportation.tripId && e.description.includes(transportation.name) && e.type === 'transport');
    
    if (transportation.added) {
      // Remove transportation and its expense
      transportation.added = 0;
      if (existingExpense) {
        this.expenses.delete(existingExpense.id);
      }
    } else {
      // Add transportation and create expense
      transportation.added = 1;
      if (!existingExpense) {
        const expenseId = randomUUID();
        const expense: Expense = {
          id: expenseId,
          tripId: transportation.tripId,
          description: transportation.name,
          amount: transportation.price,
          category: 'transport',
          type: 'transport',
          metadata: null,
          createdAt: new Date()
        };
        this.expenses.set(expenseId, expense);
      }
    }
    
    this.transportation.set(id, transportation);
    return transportation;
  }

  // City methods
  async getTripCities(tripId: string): Promise<TripCity[]> {
    return Array.from(this.tripCities.values())
      .filter(city => city.tripId === tripId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createTripCity(insertCity: InsertTripCity): Promise<TripCity> {
    const id = randomUUID();
    const city: TripCity = {
      ...insertCity,
      id,
      country: insertCity.country || null,
      arrivalDate: insertCity.arrivalDate || null,
      departureDate: insertCity.departureDate || null,
    };
    this.tripCities.set(id, city);
    return city;
  }

  async updateTripCity(id: string, update: Partial<InsertTripCity>): Promise<TripCity | undefined> {
    const city = this.tripCities.get(id);
    if (!city) return undefined;
    
    const updatedCity = { ...city, ...update };
    this.tripCities.set(id, updatedCity);
    return updatedCity;
  }

  async deleteTripCity(id: string): Promise<boolean> {
    // Also delete all routes involving this city
    const routesToDelete = Array.from(this.cityRoutes.values())
      .filter(route => route.fromCityId === id || route.toCityId === id);
    
    for (const route of routesToDelete) {
      this.cityRoutes.delete(route.id);
    }
    
    return this.tripCities.delete(id);
  }

  async reorderTripCities(tripId: string, cityIds: string[]): Promise<boolean> {
    const cities = await this.getTripCities(tripId);
    
    for (let i = 0; i < cityIds.length; i++) {
      const cityId = cityIds[i];
      const city = this.tripCities.get(cityId);
      if (city && city.tripId === tripId) {
        city.orderIndex = i;
        this.tripCities.set(cityId, city);
      }
    }
    
    return true;
  }

  // City Route methods
  async getCityRoutes(tripId: string): Promise<CityRoute[]> {
    return Array.from(this.cityRoutes.values()).filter(route => route.tripId === tripId);
  }

  async createCityRoute(insertRoute: InsertCityRoute): Promise<CityRoute> {
    const id = randomUUID();
    const route: CityRoute = {
      ...insertRoute,
      id,
      provider: insertRoute.provider || null,
      departureTime: insertRoute.departureTime || null,
      arrivalTime: insertRoute.arrivalTime || null,
      duration: insertRoute.duration || null,
      isRoundTrip: insertRoute.isRoundTrip || 0,
      selected: insertRoute.selected || 0,
    };
    this.cityRoutes.set(id, route);
    
    // Create expense entry if route is selected
    if (route.selected === 1) {
      const expenseId = randomUUID();
      const expense: Expense = {
        id: expenseId,
        tripId: route.tripId,
        description: `Transportation: ${route.transportMode}`,
        amount: route.price.toString(),
        category: "transport",
        type: "route",
        metadata: { routeId: route.id },
        createdAt: new Date().toISOString() as any,
      };
      this.expenses.set(expenseId, expense);
    }
    
    return route;
  }

  async toggleCityRoute(id: string): Promise<CityRoute | undefined> {
    const route = this.cityRoutes.get(id);
    if (!route) return undefined;
    
    route.selected = route.selected === 1 ? 0 : 1;
    
    // Handle expense creation/removal
    if (route.selected === 1) {
      // Create expense
      const expenseId = randomUUID();
      const expense: Expense = {
        id: expenseId,
        tripId: route.tripId,
        description: `Transportation: ${route.transportMode}`,
        amount: route.price.toString(),
        category: "transport",
        type: "route",
        metadata: { routeId: route.id },
        createdAt: new Date().toISOString() as any,
      };
      this.expenses.set(expenseId, expense);
    } else {
      // Remove related expenses
      const expensesToDelete = Array.from(this.expenses.values())
        .filter(expense => 
          expense.type === "route" && 
          expense.metadata && 
          typeof expense.metadata === 'object' && 
          'routeId' in expense.metadata && 
          expense.metadata.routeId === route.id
        );
      
      for (const expense of expensesToDelete) {
        this.expenses.delete(expense.id);
      }
    }
    
    this.cityRoutes.set(id, route);
    return route;
  }

  async deleteCityRoute(id: string): Promise<boolean> {
    const route = this.cityRoutes.get(id);
    if (!route) return false;
    
    // Remove related expenses
    const expensesToDelete = Array.from(this.expenses.values())
      .filter(expense => 
        expense.type === "route" && 
        expense.metadata && 
        typeof expense.metadata === 'object' && 
        'routeId' in expense.metadata && 
        expense.metadata.routeId === route.id
      );
    
    for (const expense of expensesToDelete) {
      this.expenses.delete(expense.id);
    }
    
    return this.cityRoutes.delete(id);
  }

  // Collaborator methods
  async getTripCollaborators(tripId: string): Promise<TripCollaborator[]> {
    return Array.from(this.tripCollaborators.values()).filter(collab => collab.tripId === tripId);
  }

  async createTripCollaborator(insertCollaborator: InsertTripCollaborator): Promise<TripCollaborator> {
    const id = randomUUID();
    const collaborator: TripCollaborator = {
      ...insertCollaborator,
      id,
      role: insertCollaborator.role || "viewer",
      inviteStatus: insertCollaborator.inviteStatus || "pending",
      invitedAt: new Date().toISOString() as any,
      joinedAt: null
    };
    this.tripCollaborators.set(id, collaborator);
    return collaborator;
  }

  async updateTripCollaborator(id: string, update: Partial<InsertTripCollaborator>): Promise<TripCollaborator | undefined> {
    const collaborator = this.tripCollaborators.get(id);
    if (!collaborator) return undefined;
    
    const updatedCollaborator = { ...collaborator, ...update };
    this.tripCollaborators.set(id, updatedCollaborator);
    return updatedCollaborator;
  }

  async deleteTripCollaborator(id: string): Promise<boolean> {
    return this.tripCollaborators.delete(id);
  }

  // Trip Share methods
  async getTripShares(tripId: string): Promise<TripShare[]> {
    return Array.from(this.tripShares.values()).filter(share => share.tripId === tripId);
  }

  async createTripShare(insertShare: InsertTripShare): Promise<TripShare> {
    const id = randomUUID();
    const shareToken = randomUUID().replace(/-/g, '');
    const share: TripShare = {
      ...insertShare,
      id,
      shareToken,
      permissions: insertShare.permissions || "view",
      createdAt: new Date().toISOString() as any,
      expiresAt: insertShare.expiresAt || null,
      isActive: 1
    };
    this.tripShares.set(id, share);
    return share;
  }

  async deactivateTripShare(id: string): Promise<TripShare | undefined> {
    const share = this.tripShares.get(id);
    if (!share) return undefined;
    
    share.isActive = 0;
    this.tripShares.set(id, share);
    return share;
  }
}

export const storage = new MemStorage();
