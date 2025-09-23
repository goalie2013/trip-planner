import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MapPin, Calendar, Users } from "lucide-react";
import type { Trip } from "@shared/schema";

export default function Home() {
  const { data: trips, isLoading } = useQuery<Trip[]>({
    queryKey: ["/api/trips"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-primary">TripBudget</h1>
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary" data-testid="logo">TripBudget</h1>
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground" data-testid="page-title">My Trips</h2>
            <p className="text-muted-foreground mt-2" data-testid="page-description">Plan and manage your travel adventures</p>
          </div>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-new-trip">
            <Plus className="w-4 h-4 mr-2" />
            New Trip
          </Button>
        </div>

        {/* Trip Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trips?.map((trip) => (
            <Link key={trip.id} href={`/trip/${trip.id}`} className="block">
              <Card className="hover:shadow-md transition-shadow cursor-pointer border border-border" data-testid={`card-trip-${trip.id}`}>
                <CardContent className="p-6">
                  <div className="mb-4">
                    <h3 className="text-xl font-semibold text-foreground mb-2" data-testid={`trip-name-${trip.id}`}>{trip.name}</h3>
                    <div className="flex items-center text-muted-foreground text-sm mb-2">
                      <MapPin className="w-4 h-4 mr-1" />
                      <span data-testid={`trip-destination-${trip.id}`}>{trip.destination}</span>
                    </div>
                    <div className="flex items-center text-muted-foreground text-sm mb-2">
                      <Calendar className="w-4 h-4 mr-1" />
                      <span data-testid={`trip-dates-${trip.id}`}>{trip.startDate} - {trip.endDate}</span>
                    </div>
                    <div className="flex items-center text-muted-foreground text-sm">
                      <Users className="w-4 h-4 mr-1" />
                      <span data-testid={`trip-travelers-${trip.id}`}>{trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <div className="border-t border-border pt-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Budget</span>
                      <span className="font-semibold text-foreground" data-testid={`trip-budget-${trip.id}`}>${trip.totalBudget}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          
          {/* Create New Trip Card */}
          <Card className="border-2 border-dashed border-border hover:border-primary transition-colors cursor-pointer" data-testid="card-create-trip">
            <CardContent className="p-6 flex flex-col items-center justify-center h-full min-h-[200px]">
              <Plus className="w-12 h-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">Create New Trip</h3>
              <p className="text-sm text-muted-foreground text-center">Start planning your next adventure</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
