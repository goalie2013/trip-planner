import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Route, Plus, Plane, Train, Bus, Car, Clock, DollarSign } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertCityRouteSchema, type CityRoute, type TripCity, type Trip } from "@shared/schema";
import { z } from "zod";

interface CityRoutesProps {
  tripId: string;
}

type AddRouteFormData = z.infer<typeof insertCityRouteSchema>;

export default function CityRoutes({ tripId }: CityRoutesProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const { data: trip } = useQuery<Trip>({
    queryKey: ["/api/trips", tripId],
  });

  const { data: cities = [] } = useQuery<TripCity[]>({
    queryKey: ["/api/trips", tripId, "cities"],
  });

  const { data: routes = [] } = useQuery<CityRoute[]>({
    queryKey: ["/api/trips", tripId, "routes"],
  });

  // Sort cities by order for logical flow
  const sortedCities = [...cities].sort((a, b) => a.orderIndex - b.orderIndex);

  // Generate suggested routes based on trip flow
  const suggestedRoutes = (() => {
    if (!trip?.startingLocation || sortedCities.length === 0) return [];
    
    const suggestions = [];
    
    // Route from starting location to first city
    if (sortedCities.length > 0) {
      suggestions.push({
        from: trip.startingLocation,
        to: sortedCities[0].name,
        type: 'start-to-first'
      });
    }
    
    // Routes between consecutive cities
    for (let i = 0; i < sortedCities.length - 1; i++) {
      suggestions.push({
        from: sortedCities[i].name,
        to: sortedCities[i + 1].name,
        type: 'city-to-city',
        fromId: sortedCities[i].id,
        toId: sortedCities[i + 1].id
      });
    }
    
    // Return route from last city to starting location
    if (sortedCities.length > 0) {
      suggestions.push({
        from: sortedCities[sortedCities.length - 1].name,
        to: trip.startingLocation,
        type: 'last-to-start'
      });
    }
    
    return suggestions;
  })();

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AddRouteFormData>({
    resolver: zodResolver(insertCityRouteSchema),
    defaultValues: {
      tripId,
      fromCityId: "",
      toCityId: "",
      transportMode: "",
      provider: "",
      departureTime: "",
      arrivalTime: "",
      duration: "",
      price: "0",
      isRoundTrip: 0,
      selected: 0,
    },
  });

  const addRouteMutation = useMutation({
    mutationFn: async (data: AddRouteFormData) => {
      return apiRequest("POST", `/api/trips/${tripId}/routes`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "routes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Route added",
        description: "New transportation route has been added to your trip.",
      });
      form.reset();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add route. Please try again.",
        variant: "destructive",
      });
    },
  });

  const toggleRouteMutation = useMutation({
    mutationFn: async (routeId: string) => {
      return apiRequest("POST", `/api/routes/${routeId}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "routes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Route updated",
        description: "Transportation route has been updated in your trip.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update route. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getTransportIcon = (mode: string) => {
    switch (mode) {
      case 'flight':
        return <Plane className="w-4 h-4" />;
      case 'train':
        return <Train className="w-4 h-4" />;
      case 'bus':
        return <Bus className="w-4 h-4" />;
      case 'car':
        return <Car className="w-4 h-4" />;
      default:
        return <Route className="w-4 h-4" />;
    }
  };

  const getCityName = (cityId: string) => {
    const city = cities.find(c => c.id === cityId);
    return city ? city.name : "Unknown City";
  };

  const onSubmit = (data: AddRouteFormData) => {
    addRouteMutation.mutate(data);
  };

  if (cities.length < 2) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center" data-testid="routes-title">
            <Route className="w-5 h-5 mr-2" />
            City-to-City Transportation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <Route className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Add at least 2 cities to plan routes</p>
            <p className="text-sm">Transportation options will appear once you have multiple destinations</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Suggested Routes Section */}
      {suggestedRoutes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center" data-testid="suggested-routes-title">
              <Route className="w-5 h-5 mr-2" />
              Suggested Routes for Your Trip
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {!trip?.startingLocation && (
                <div className="bg-muted p-3 rounded-lg">
                  <p className="text-sm text-muted-foreground">
                    💡 Set your starting location in the trip header above to see suggested routes
                  </p>
                </div>
              )}
              {trip?.startingLocation && suggestedRoutes.map((suggestion, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm font-medium">{suggestion.from}</span>
                      <span className="text-muted-foreground">→</span>
                      <span className="text-sm font-medium">{suggestion.to}</span>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {suggestion.type === 'start-to-first' ? 'Start Journey' : 
                       suggestion.type === 'city-to-city' ? 'City Hop' : 'Return Home'}
                    </Badge>
                  </div>
                  {suggestion.type === 'city-to-city' && suggestion.fromId && suggestion.toId && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        form.reset({
                          ...form.getValues(),
                          fromCityId: suggestion.fromId,
                          toCityId: suggestion.toId,
                        });
                        setIsDialogOpen(true);
                      }}
                    >
                      Add Route
                    </Button>
                  )}
                  {suggestion.type !== 'city-to-city' && (
                    <span className="text-xs text-muted-foreground">Manual booking required</span>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Existing Routes Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between" data-testid="routes-title">
            <div className="flex items-center">
              <Route className="w-5 h-5 mr-2" />
              Your Transportation Routes
            </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="add-route-button">
                <Plus className="w-4 h-4 mr-2" />
                Add Route
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Transportation Route</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="fromCityId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>From City *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-from-city">
                                <SelectValue placeholder="Select departure city" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city.id} value={city.id}>
                                  {city.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="toCityId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>To City *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-to-city">
                                <SelectValue placeholder="Select destination city" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city.id} value={city.id}>
                                  {city.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="transportMode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Transport Mode *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-transport-mode">
                                <SelectValue placeholder="Select transport" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="flight">Flight</SelectItem>
                              <SelectItem value="train">Train</SelectItem>
                              <SelectItem value="bus">Bus</SelectItem>
                              <SelectItem value="car">Car/Taxi</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="provider"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Provider</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g. JetBlue, Amtrak" data-testid="input-provider" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="departureTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Departure</FormLabel>
                          <FormControl>
                            <Input {...field} type="datetime-local" data-testid="input-departure-time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="arrivalTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Arrival</FormLabel>
                          <FormControl>
                            <Input {...field} type="datetime-local" data-testid="input-arrival-time" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="2h 30m" data-testid="input-duration" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price *</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" step="0.01" placeholder="150.00" data-testid="input-price" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="isRoundTrip"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3">
                          <div className="space-y-0.5">
                            <FormLabel className="text-base">Round Trip</FormLabel>
                            <div className="text-sm text-muted-foreground">
                              Return journey included
                            </div>
                          </div>
                          <FormControl>
                            <Switch
                              checked={field.value === 1}
                              onCheckedChange={(checked) => field.onChange(checked ? 1 : 0)}
                              data-testid="toggle-round-trip"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      data-testid="cancel-route-button"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={addRouteMutation.isPending}
                      data-testid="save-route-button"
                    >
                      {addRouteMutation.isPending ? "Adding..." : "Add Route"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {routes.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Route className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No routes added yet</p>
            <p className="text-sm">Add transportation between your cities</p>
          </div>
        ) : (
          <div className="space-y-4" data-testid="routes-list">
            {routes.map((route) => (
              <div
                key={route.id}
                className={`border rounded-lg p-4 transition-all duration-200 ${
                  route.selected === 1 ? "border-primary bg-primary/5" : "border-border"
                }`}
                data-testid={`route-item-${route.id}`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      {getTransportIcon(route.transportMode)}
                      <span className="font-medium" data-testid={`route-path-${route.id}`}>
                        {getCityName(route.fromCityId)} → {getCityName(route.toCityId)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline" className="text-xs">
                        {route.transportMode}
                      </Badge>
                      {route.isRoundTrip === 1 && (
                        <Badge variant="secondary" className="text-xs">
                          Round Trip
                        </Badge>
                      )}
                      {route.selected === 1 && (
                        <Badge className="text-xs">Selected</Badge>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="text-right text-sm">
                      <div className="flex items-center text-primary font-medium">
                        <DollarSign className="w-4 h-4 mr-1" />
                        {parseFloat(route.price).toLocaleString()}
                      </div>
                      {route.duration && (
                        <div className="flex items-center text-muted-foreground">
                          <Clock className="w-3 h-3 mr-1" />
                          {route.duration}
                        </div>
                      )}
                    </div>
                    
                    <Button
                      size="sm"
                      variant={route.selected === 1 ? "default" : "outline"}
                      onClick={() => toggleRouteMutation.mutate(route.id)}
                      disabled={toggleRouteMutation.isPending}
                      data-testid={`toggle-route-${route.id}`}
                    >
                      {route.selected === 1 ? "Remove" : "Select"}
                    </Button>
                  </div>
                </div>
                
                {route.provider && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    Provider: {route.provider}
                  </div>
                )}
                
                {(route.departureTime || route.arrivalTime) && (
                  <div className="mt-2 text-sm text-muted-foreground">
                    {route.departureTime && `Departs: ${new Date(route.departureTime).toLocaleString()}`}
                    {route.departureTime && route.arrivalTime && " • "}
                    {route.arrivalTime && `Arrives: ${new Date(route.arrivalTime).toLocaleString()}`}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
      </Card>
    </div>
  );
}