import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { MapPin, Plus, X, GripVertical } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { insertTripCitySchema, type TripCity } from "@shared/schema";
import { z } from "zod";

interface CitiesManagementProps {
  tripId: string;
}

const addCitySchema = insertTripCitySchema.extend({
  orderIndex: z.number().optional(),
});

type AddCityFormData = z.infer<typeof addCitySchema>;

export default function CitiesManagement({ tripId }: CitiesManagementProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  
  const { data: cities = [] } = useQuery<TripCity[]>({
    queryKey: ["/api/trips", tripId, "cities"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<AddCityFormData>({
    resolver: zodResolver(addCitySchema),
    defaultValues: {
      name: "",
      country: "",
      arrivalDate: "",
      departureDate: "",
      tripId,
      orderIndex: cities.length,
    },
  });

  const addCityMutation = useMutation({
    mutationFn: async (data: AddCityFormData) => {
      console.log("Mutation triggered with data:", data);
      console.log("Sending city data to API:", data);
      return apiRequest("POST", `/api/trips/${tripId}/cities`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "cities"] });
      toast({
        title: "City added",
        description: "New city has been added to your trip.",
      });
      form.reset();
      setIsDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add city. Please try again.",
        variant: "destructive",
      });
    },
  });

  const removeCityMutation = useMutation({
    mutationFn: async (cityId: string) => {
      return apiRequest("DELETE", `/api/cities/${cityId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "cities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "routes"] });
      toast({
        title: "City removed",
        description: "City has been removed from your trip.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove city. Please try again.",
        variant: "destructive",
      });
    },
  });

  const reorderCitiesMutation = useMutation({
    mutationFn: async (cityIds: string[]) => {
      return apiRequest("POST", `/api/trips/${tripId}/cities/reorder`, { cityIds });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "cities"] });
      toast({
        title: "Cities reordered",
        description: "Trip cities have been reordered successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reorder cities. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      return;
    }

    const reorderedCities = [...cities];
    const draggedCity = reorderedCities[draggedIndex];
    
    reorderedCities.splice(draggedIndex, 1);
    reorderedCities.splice(dropIndex, 0, draggedCity);
    
    const cityIds = reorderedCities.map(city => city.id);
    reorderCitiesMutation.mutate(cityIds);
    
    setDraggedIndex(null);
  };

  const onSubmit = (data: AddCityFormData) => {
    console.log("Form submission triggered with data:", data);
    console.log("Form errors:", form.formState.errors);
    addCityMutation.mutate(data);
  };

  const handleOpenAddCity = () => {
    // Reset form with fresh values when dialog opens
    form.reset({
      name: "",
      country: "",
      arrivalDate: "",
      departureDate: "",
      tripId,
      orderIndex: cities.length,
    });
    setIsDialogOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between" data-testid="cities-title">
          <div className="flex items-center">
            <MapPin className="w-5 h-5 mr-2" />
            Travel Cities
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="add-city-button" onClick={handleOpenAddCity}>
                <Plus className="w-4 h-4 mr-2" />
                Add City
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New City</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>City Name *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Tokyo" data-testid="input-city-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="country"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Country</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Japan" data-testid="input-country" value={field.value || ""} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="arrivalDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Arrival Date</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-arrival-date" value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="departureDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Departure Date</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" data-testid="input-departure-date" value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsDialogOpen(false)}
                      data-testid="cancel-city-button"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={addCityMutation.isPending}
                      data-testid="save-city-button"
                    >
                      {addCityMutation.isPending ? "Adding..." : "Add City"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {cities.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No cities added yet</p>
            <p className="text-sm">Add cities to plan your travel route</p>
          </div>
        ) : (
          <div className="space-y-2" data-testid="cities-list">
            {cities.map((city, index) => (
              <div
                key={city.id}
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                className={`flex items-center justify-between p-3 bg-muted rounded-lg border-2 border-transparent hover:border-primary/20 cursor-move transition-colors ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
                data-testid={`city-item-${city.id}`}
              >
                <div className="flex items-center space-x-3">
                  <GripVertical className="w-4 h-4 text-muted-foreground" />
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground" data-testid={`city-name-${city.id}`}>
                      {city.name}
                    </h4>
                    {city.country && (
                      <p className="text-sm text-muted-foreground" data-testid={`city-country-${city.id}`}>
                        {city.country}
                      </p>
                    )}
                    {(city.arrivalDate || city.departureDate) && (
                      <p className="text-xs text-muted-foreground">
                        {city.arrivalDate && `Arrive: ${city.arrivalDate}`}
                        {city.arrivalDate && city.departureDate && " • "}
                        {city.departureDate && `Depart: ${city.departureDate}`}
                      </p>
                    )}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => removeCityMutation.mutate(city.id)}
                  disabled={removeCityMutation.isPending}
                  data-testid={`remove-city-${city.id}`}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}