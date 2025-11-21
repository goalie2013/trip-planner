import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import TripHeader from "@/components/trip-header";
import BudgetTracker from "@/components/budget-tracker";
import BudgetOptimizer from "@/components/budget-optimizer";
import TripSharing from "@/components/trip-sharing";
import FlightSearch from "@/components/flight-search";
import AccommodationSearch from "@/components/accommodation-search";
import CityRoutes from "@/components/city-routes";
import Attractions from "@/components/attractions";
import ItineraryTimeline from "@/components/itinerary-timeline";
import type { Trip } from "@shared/schema";

export default function TripDetail() {
  const { tripId } = useParams();
  
  const { data: trip, isLoading } = useQuery<Trip>({
    queryKey: ["/api/trips", tripId],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/">
                <h1 className="text-2xl font-bold text-primary cursor-pointer hover:opacity-80 transition-opacity">TripBudget</h1>
              </Link>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/">
                <h1 className="text-2xl font-bold text-primary cursor-pointer hover:opacity-80 transition-opacity">TripBudget</h1>
              </Link>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground">Trip not found</h2>
            <p className="text-muted-foreground mt-2">The trip you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Link href="/">
                <h1 className="text-2xl font-bold text-primary cursor-pointer hover:opacity-80 transition-opacity" data-testid="logo">TripBudget</h1>
              </Link>
              <nav className="hidden md:ml-10 md:flex space-x-8">
                <a href="#" className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-trips">My Trips</a>
                <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-discover">Discover</a>
                <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-help">Help</a>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-muted-foreground hover:text-primary" data-testid="notifications">
                <i className="fas fa-bell text-lg"></i>
              </button>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center" data-testid="user-avatar">
                <span className="text-primary-foreground text-sm font-medium">JD</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TripHeader trip={trip} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Sidebar - Budget Tracker */}
          <div className="lg:col-span-1 space-y-6">
            <BudgetTracker tripId={trip.id} />
            <BudgetOptimizer tripId={trip.id} />
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            <CityRoutes tripId={trip.id} />
            <FlightSearch tripId={trip.id} />
            <AccommodationSearch tripId={trip.id} />
            <Attractions tripId={trip.id} />
            <TripSharing tripId={trip.id} />
          </div>
        </div>

        {/* Trip Itinerary */}
        <ItineraryTimeline tripId={trip.id} />
      </div>
    </div>
  );
}
