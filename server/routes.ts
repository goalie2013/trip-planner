import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertTripSchema, insertExpenseSchema, insertFlightSchema, insertAccommodationSchema, insertActivitySchema, insertTransportationSchema, insertTripCitySchema, insertCityRouteSchema, insertTripCollaboratorSchema, insertTripShareSchema } from "@shared/schema";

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

  // Cities routes
  app.get("/api/trips/:tripId/cities", async (req, res) => {
    try {
      const cities = await storage.getTripCities(req.params.tripId);
      res.json(cities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch cities" });
    }
  });

  app.post("/api/trips/:tripId/cities", async (req, res) => {
    try {
      const cityData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertTripCitySchema.parse(cityData);
      const city = await storage.createTripCity(validatedData);
      res.status(201).json(city);
    } catch (error) {
      res.status(400).json({ message: "Invalid city data" });
    }
  });

  app.patch("/api/cities/:id", async (req, res) => {
    try {
      const city = await storage.updateTripCity(req.params.id, req.body);
      if (!city) {
        return res.status(404).json({ message: "City not found" });
      }
      res.json(city);
    } catch (error) {
      res.status(400).json({ message: "Invalid city data" });
    }
  });

  app.delete("/api/cities/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTripCity(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "City not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete city" });
    }
  });

  app.post("/api/trips/:tripId/cities/reorder", async (req, res) => {
    try {
      const { cityIds } = req.body;
      await storage.reorderTripCities(req.params.tripId, cityIds);
      res.status(200).json({ message: "Cities reordered successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to reorder cities" });
    }
  });

  // City Routes
  app.get("/api/trips/:tripId/routes", async (req, res) => {
    try {
      const routes = await storage.getCityRoutes(req.params.tripId);
      res.json(routes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  app.post("/api/trips/:tripId/routes", async (req, res) => {
    try {
      const routeData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertCityRouteSchema.parse(routeData);
      const route = await storage.createCityRoute(validatedData);
      res.status(201).json(route);
    } catch (error) {
      res.status(400).json({ message: "Invalid route data" });
    }
  });

  app.post("/api/routes/:id/toggle", async (req, res) => {
    try {
      const route = await storage.toggleCityRoute(req.params.id);
      if (!route) {
        return res.status(404).json({ message: "Route not found" });
      }
      res.json(route);
    } catch (error) {
      res.status(500).json({ message: "Failed to toggle route" });
    }
  });

  app.delete("/api/routes/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteCityRoute(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Route not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete route" });
    }
  });

  // Collaborator routes
  app.get("/api/trips/:tripId/collaborators", async (req, res) => {
    try {
      const collaborators = await storage.getTripCollaborators(req.params.tripId);
      res.json(collaborators);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch collaborators" });
    }
  });

  app.post("/api/trips/:tripId/collaborators", async (req, res) => {
    try {
      const collaboratorData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertTripCollaboratorSchema.parse(collaboratorData);
      const collaborator = await storage.createTripCollaborator(validatedData);
      res.status(201).json(collaborator);
    } catch (error) {
      res.status(400).json({ message: "Invalid collaborator data" });
    }
  });

  app.patch("/api/collaborators/:id", async (req, res) => {
    try {
      // Allow partial updates with just role field
      const { role, inviteStatus } = req.body;
      const updateData: any = {};
      if (role) updateData.role = role;
      if (inviteStatus) updateData.inviteStatus = inviteStatus;
      
      const collaborator = await storage.updateTripCollaborator(req.params.id, updateData);
      if (!collaborator) {
        return res.status(404).json({ message: "Collaborator not found" });
      }
      res.json(collaborator);
    } catch (error) {
      res.status(400).json({ message: "Invalid collaborator data" });
    }
  });

  app.delete("/api/collaborators/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteTripCollaborator(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Collaborator not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete collaborator" });
    }
  });

  // Trip Share routes
  app.get("/api/trips/:tripId/shares", async (req, res) => {
    try {
      const shares = await storage.getTripShares(req.params.tripId);
      res.json(shares);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch shares" });
    }
  });

  app.post("/api/trips/:tripId/shares", async (req, res) => {
    try {
      const shareData = { ...req.body, tripId: req.params.tripId };
      const validatedData = insertTripShareSchema.parse(shareData);
      const share = await storage.createTripShare(validatedData);
      res.status(201).json(share);
    } catch (error) {
      res.status(400).json({ message: "Invalid share data" });
    }
  });

  app.delete("/api/shares/:id", async (req, res) => {
    try {
      const share = await storage.deactivateTripShare(req.params.id);
      if (!share) {
        return res.status(404).json({ message: "Share not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to deactivate share" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
