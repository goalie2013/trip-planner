import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTripSchema, insertExpenseSchema, insertFlightSchema, insertAccommodationSchema, insertActivitySchema, insertTransportationSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Trip routes
  app.get("/api/trips", async (req, res) => {
    try {
      const trips = await storage.getTrips();
      res.json(trips);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trips" });
    }
  });

  app.get("/api/trips/:id", async (req, res) => {
    try {
      const trip = await storage.getTrip(req.params.id);
      if (!trip) {
        return res.status(404).json({ message: "Trip not found" });
      }
      res.json(trip);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch trip" });
    }
  });

  app.post("/api/trips", async (req, res) => {
    try {
      const validatedData = insertTripSchema.parse(req.body);
      const trip = await storage.createTrip(validatedData);
      res.status(201).json(trip);
    } catch (error) {
      res.status(400).json({ message: "Invalid trip data" });
    }
  });

  app.patch("/api/trips/:id", async (req, res) => {
    try {
      const partialData = insertTripSchema.partial().parse(req.body);
      const trip = await storage.updateTrip(req.params.id, partialData);
      if (!trip) {
        return res.status(404).json({ message: "Trip not found" });
      }
      res.json(trip);
    } catch (error) {
      res.status(400).json({ message: "Invalid trip data" });
    }
  });

  app.delete("/api/trips/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTrip(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Trip not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete trip" });
    }
  });

  // Expense routes
  app.get("/api/trips/:tripId/expenses", async (req, res) => {
    try {
      const expenses = await storage.getExpenses(req.params.tripId);
      res.json(expenses);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch expenses" });
    }
  });

  app.post("/api/trips/:tripId/expenses", async (req, res) => {
    try {
      const expenseData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertExpenseSchema.parse(expenseData);
      const expense = await storage.createExpense(validatedData);
      res.status(201).json(expense);
    } catch (error) {
      res.status(400).json({ message: "Invalid expense data" });
    }
  });

  app.delete("/api/expenses/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteExpense(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Expense not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete expense" });
    }
  });

  // Flight routes
  app.get("/api/trips/:tripId/flights", async (req, res) => {
    try {
      const flights = await storage.getFlights(req.params.tripId);
      res.json(flights);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch flights" });
    }
  });

  app.post("/api/flights/:id/select", async (req, res) => {
    try {
      const flight = await storage.selectFlight(req.params.id);
      if (!flight) {
        return res.status(404).json({ message: "Flight not found" });
      }
      res.json(flight);
    } catch (error) {
      res.status(500).json({ message: "Failed to select flight" });
    }
  });

  // Accommodation routes
  app.get("/api/trips/:tripId/accommodations", async (req, res) => {
    try {
      const accommodations = await storage.getAccommodations(req.params.tripId);
      res.json(accommodations);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch accommodations" });
    }
  });

  app.post("/api/accommodations/:id/select", async (req, res) => {
    try {
      const accommodation = await storage.selectAccommodation(req.params.id);
      if (!accommodation) {
        return res.status(404).json({ message: "Accommodation not found" });
      }
      res.json(accommodation);
    } catch (error) {
      res.status(500).json({ message: "Failed to select accommodation" });
    }
  });

  // Activity routes
  app.get("/api/trips/:tripId/activities", async (req, res) => {
    try {
      const activities = await storage.getActivities(req.params.tripId);
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  app.post("/api/activities/:id/toggle", async (req, res) => {
    try {
      const activity = await storage.toggleActivity(req.params.id);
      if (!activity) {
        return res.status(404).json({ message: "Activity not found" });
      }
      res.json(activity);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle activity" });
    }
  });

  app.post("/api/trips/:tripId/activities", async (req, res) => {
    try {
      const activityData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertActivitySchema.parse(activityData);
      const activity = await storage.createActivity(validatedData);
      res.status(201).json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid activity data" });
    }
  });

  // Transportation routes
  app.get("/api/trips/:tripId/transportation", async (req, res) => {
    try {
      const transportation = await storage.getTransportation(req.params.tripId);
      res.json(transportation);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch transportation" });
    }
  });

  app.post("/api/transportation/:id/toggle", async (req, res) => {
    try {
      const transportation = await storage.toggleTransportation(req.params.id);
      if (!transportation) {
        return res.status(404).json({ message: "Transportation not found" });
      }
      res.json(transportation);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle transportation" });
    }
  });

  app.post("/api/trips/:tripId/transportation", async (req, res) => {
    try {
      const transportData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertTransportationSchema.parse(transportData);
      const transportation = await storage.createTransportation(validatedData);
      res.status(201).json(transportation);
    } catch (error) {
      res.status(400).json({ message: "Invalid transportation data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
