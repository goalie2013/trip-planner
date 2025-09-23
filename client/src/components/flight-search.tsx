import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plane } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Flight } from "@shared/schema";

interface FlightSearchProps {
  tripId: string;
}

export default function FlightSearch({ tripId }: FlightSearchProps) {
  const { data: flights = [] } = useQuery<Flight[]>({
    queryKey: ["/api/trips", tripId, "flights"],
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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="flights-title">
            <Plane className="w-5 h-5 mr-2" />
            Flights
          </CardTitle>
          <Button variant="outline" size="sm" data-testid="button-search-flights">
            <Search className="w-4 h-4 mr-1" />
            Search Flights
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
