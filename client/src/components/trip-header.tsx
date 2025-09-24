import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Share, Edit, MapPin, Pencil } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Trip } from "@shared/schema";
import { z } from "zod";

interface TripHeaderProps {
  trip: Trip;
}

const startingLocationSchema = z.object({
  startingLocation: z.string().min(1, "Starting location is required"),
});

type StartingLocationData = z.infer<typeof startingLocationSchema>;

export default function TripHeader({ trip }: TripHeaderProps) {
  const [isLocationDialogOpen, setIsLocationDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const form = useForm<StartingLocationData>({
    resolver: zodResolver(startingLocationSchema),
    defaultValues: {
      startingLocation: trip.startingLocation || "",
    },
  });

  const updateLocationMutation = useMutation({
    mutationFn: async (data: StartingLocationData) => {
      return apiRequest("PATCH", `/api/trips/${trip.id}`, {
        startingLocation: data.startingLocation,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", trip.id] });
      toast({
        title: "Starting location updated",
        description: "Your trip starting location has been saved.",
      });
      setIsLocationDialogOpen(false);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update starting location. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmitLocation = (data: StartingLocationData) => {
    updateLocationMutation.mutate(data);
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6 mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-foreground mb-2" data-testid="trip-name">{trip.name}</h2>
          <div className="space-y-1">
            <p className="text-muted-foreground" data-testid="trip-details">
              {formatDate(trip.startDate)} - {formatDate(trip.endDate)} • {trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}
            </p>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">
                Starting from: 
              </span>
              {trip.startingLocation ? (
                <span className="text-sm font-medium" data-testid="starting-location">
                  {trip.startingLocation}
                </span>
              ) : (
                <span className="text-sm text-muted-foreground italic">
                  Not set
                </span>
              )}
              <Dialog open={isLocationDialogOpen} onOpenChange={setIsLocationDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="p-1 h-auto" data-testid="edit-starting-location">
                    <Pencil className="w-3 h-3" />
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Set Starting Location</DialogTitle>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmitLocation)} className="space-y-4">
                      <FormField
                        control={form.control}
                        name="startingLocation"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Where are you starting your trip from? *</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                placeholder="e.g., New York, USA or London, UK" 
                                data-testid="input-starting-location" 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end space-x-2">
                        <Button 
                          type="button" 
                          variant="outline" 
                          onClick={() => setIsLocationDialogOpen(false)}
                          data-testid="cancel-location"
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="submit" 
                          disabled={updateLocationMutation.isPending}
                          data-testid="save-location"
                        >
                          {updateLocationMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <Button variant="outline" className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-share">
            <Share className="w-4 h-4 mr-2" />
            Share Trip
          </Button>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-edit">
            <Edit className="w-4 h-4 mr-2" />
            Edit Trip
          </Button>
        </div>
      </div>
    </div>
  );
}
