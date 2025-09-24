import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plane, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Flight, Trip } from "@shared/schema";

interface FlightSearchProps {
  tripId: string;
}

export default function FlightSearch({ tripId }: FlightSearchProps) {
  // Get trip data to access starting location
  const { data: trip } = useQuery<Trip>({
    queryKey: ["/api/trips", tripId],
  });

  // Include starting location in query key so flights refresh when it changes
  const { data: flights = [], refetch: refetchFlights, isRefetching } = useQuery<Flight[]>({
    queryKey: ["/api/trips", tripId, "flights", trip?.startingLocation],
    queryFn: async () => {
      const startingLocation = trip?.startingLocation;
      const url = startingLocation 
        ? `/api/trips/${tripId}/flights/${encodeURIComponent(startingLocation)}`
        : `/api/trips/${tripId}/flights`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch flights: ${response.statusText}`);
      }
      return response.json();
    },
    enabled: !!trip, // Only run query when trip data is available
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const selectFlightMutation = useMutation({
    mutationFn: async (flightId: string) => {
      return apiRequest("POST", `/api/flights/${flightId}/select`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "flights"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Flight selected",
        description: "Flight has been added to your trip and budget.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to select flight. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRefreshFlights = async () => {
    try {
      await refetchFlights();
      toast({
        title: "Flights refreshed",
        description: trip?.startingLocation ? 
          `Updated flight search from ${trip.startingLocation}` : 
          "Flight search has been refreshed.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to refresh flights. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="flights-title">
            <Plane className="w-5 h-5 mr-2" />
            Flights
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefreshFlights}
            disabled={isRefetching}
            data-testid="button-search-flights"
          >
            {isRefetching ? (
              <RefreshCw className="w-4 h-4 mr-1 animate-spin" />
            ) : (
              <Search className="w-4 h-4 mr-1" />
            )}
            {isRefetching ? "Refreshing..." : "Search Flights"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {flights.map((flight) => (
          <div 
            key={flight.id} 
            className={`border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer ${flight.selected ? 'border-primary bg-primary/5' : 'border-border'}`}
            data-testid={`flight-${flight.id}`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center space-x-4 mb-2">
                  <span className="font-medium text-foreground" data-testid={`flight-airline-${flight.id}`}>{flight.airline}</span>
                  <span className="text-sm text-muted-foreground" data-testid={`flight-number-${flight.id}`}>{flight.flightNumber}</span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span data-testid={`flight-departure-${flight.id}`}>{flight.departure} {flight.departureTime}</span>
                  <Plane className="w-3 h-3" />
                  <span data-testid={`flight-duration-${flight.id}`}>{flight.duration}</span>
                  <Plane className="w-3 h-3" />
                  <span data-testid={`flight-arrival-${flight.id}`}>{flight.arrival} {flight.arrivalTime}</span>
                </div>
                <div className="mt-2">
                  {flight.stops === 0 ? (
                    <Badge className="bg-secondary/20 text-secondary" data-testid={`flight-stops-${flight.id}`}>Direct</Badge>
                  ) : (
                    <Badge variant="outline" data-testid={`flight-stops-${flight.id}`}>{flight.stops} stop{flight.stops > 1 ? 's' : ''}</Badge>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-foreground" data-testid={`flight-price-${flight.id}`}>${flight.price}</div>
                <Button 
                  className={`mt-2 ${flight.selected ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}
                  size="sm"
                  onClick={() => selectFlightMutation.mutate(flight.id)}
                  disabled={selectFlightMutation.isPending}
                  data-testid={`button-select-flight-${flight.id}`}
                >
                  {flight.selected ? 'Selected' : 'Select'}
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
