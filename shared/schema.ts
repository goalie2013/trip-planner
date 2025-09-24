import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const trips = pgTable("trips", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  destination: text("destination").notNull(),
  startingLocation: text("starting_location"), // Where the trip begins from
  startDate: text("start_date").notNull(),
  endDate: text("end_date").notNull(),
  travelers: integer("travelers").notNull().default(1),
  totalBudget: decimal("total_budget", { precision: 10, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const expenses = pgTable("expenses", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  description: text("description").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  category: text("category").notNull(), // flights, hotels, transport, activities, food, other
  type: text("type").notNull().default("manual"), // manual, flight, hotel, transport, activity
  metadata: jsonb("metadata"), // store additional data like booking details
  createdAt: timestamp("created_at").defaultNow(),
});

export const flights = pgTable("flights", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  airline: text("airline").notNull(),
  flightNumber: text("flight_number"),
  departure: text("departure").notNull(),
  arrival: text("arrival").notNull(),
  departureTime: text("departure_time").notNull(),
  arrivalTime: text("arrival_time").notNull(),
  duration: text("duration").notNull(),
  stops: integer("stops").notNull().default(0),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  selected: integer("selected").default(0), // 0 or 1 as boolean
});

export const accommodations = pgTable("accommodations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  name: text("name").notNull(),
  type: text("type").notNull(), // hotel, airbnb, hostel, etc
  location: text("location").notNull(),
  rating: decimal("rating", { precision: 2, scale: 1 }),
  pricePerNight: decimal("price_per_night", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 10, scale: 2 }).notNull(),
  imageUrl: text("image_url"),
  selected: integer("selected").default(0),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: text("duration"),
  category: text("category").notNull(), // museum, attraction, tour, etc
  imageUrl: text("image_url"),
  added: integer("added").default(0),
});

export const transportation = pgTable("transportation", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  type: text("type").notNull(), // train, subway, taxi, rental, etc
  name: text("name").notNull(),
  description: text("description"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: text("duration"),
  added: integer("added").default(0),
});

export const tripCities = pgTable("trip_cities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  name: text("name").notNull(),
  country: text("country"),
  orderIndex: integer("order_index").notNull(),
  arrivalDate: text("arrival_date"),
  departureDate: text("departure_date"),
});

export const cityRoutes = pgTable("city_routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  fromCityId: varchar("from_city_id").references(() => tripCities.id).notNull(),
  toCityId: varchar("to_city_id").references(() => tripCities.id).notNull(),
  transportMode: text("transport_mode").notNull(), // flight, train, bus, car
  provider: text("provider"), // airline, train company, etc
  departureTime: text("departure_time"),
  arrivalTime: text("arrival_time"),
  duration: text("duration"),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  isRoundTrip: integer("is_round_trip").default(0),
  selected: integer("selected").default(0),
});

export const insertTripSchema = createInsertSchema(trips).omit({
  id: true,
  createdAt: true,
});

export const insertExpenseSchema = createInsertSchema(expenses).omit({
  id: true,
  createdAt: true,
});

export const insertFlightSchema = createInsertSchema(flights).omit({
  id: true,
});

export const insertAccommodationSchema = createInsertSchema(accommodations).omit({
  id: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
});

export const insertTransportationSchema = createInsertSchema(transportation).omit({
  id: true,
});

export const insertTripCitySchema = createInsertSchema(tripCities).omit({
  id: true,
});

export const insertCityRouteSchema = createInsertSchema(cityRoutes).omit({
  id: true,
});

export type Trip = typeof trips.$inferSelect;
export type InsertTrip = z.infer<typeof insertTripSchema>;
export type Expense = typeof expenses.$inferSelect;
export type InsertExpense = z.infer<typeof insertExpenseSchema>;
export type Flight = typeof flights.$inferSelect;
export type InsertFlight = z.infer<typeof insertFlightSchema>;
export type Accommodation = typeof accommodations.$inferSelect;
export type InsertAccommodation = z.infer<typeof insertAccommodationSchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Transportation = typeof transportation.$inferSelect;
export type InsertTransportation = z.infer<typeof insertTransportationSchema>;
export type TripCity = typeof tripCities.$inferSelect;
export type InsertTripCity = z.infer<typeof insertTripCitySchema>;
export type CityRoute = typeof cityRoutes.$inferSelect;
export type InsertCityRoute = z.infer<typeof insertCityRouteSchema>;

export const tripCollaborators = pgTable("trip_collaborators", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().default("viewer"), // owner, editor, viewer
  inviteStatus: text("invite_status").notNull().default("pending"), // pending, accepted, declined
  invitedAt: timestamp("invited_at").defaultNow(),
  joinedAt: timestamp("joined_at"),
});

export const tripShares = pgTable("trip_shares", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  tripId: varchar("trip_id").references(() => trips.id).notNull(),
  shareToken: text("share_token").notNull().unique(),
  permissions: text("permissions").notNull().default("view"), // view, edit
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow(),
  isActive: integer("is_active").default(1),
});

export const insertTripCollaboratorSchema = createInsertSchema(tripCollaborators).omit({
  id: true,
  invitedAt: true,
  joinedAt: true,
});

export const insertTripShareSchema = createInsertSchema(tripShares).omit({
  id: true,
  createdAt: true,
});

export type TripCollaborator = typeof tripCollaborators.$inferSelect;
export type InsertTripCollaborator = z.infer<typeof insertTripCollaboratorSchema>;
export type TripShare = typeof tripShares.$inferSelect;
export type InsertTripShare = z.infer<typeof insertTripShareSchema>;
