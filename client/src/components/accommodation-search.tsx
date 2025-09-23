import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Bed, Star, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Accommodation } from "@shared/schema";

interface AccommodationSearchProps {
  tripId: string;
}

export default function AccommodationSearch({ tripId }: AccommodationSearchProps) {
  const { data: accommodations = [] } = useQuery<Accommodation[]>({
    queryKey: ["/api/trips", tripId, "accommodations"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const selectAccommodationMutation = useMutation({
    mutationFn: async (accommodationId: string) => {
      return apiRequest("POST", `/api/accommodations/${accommodationId}/select`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "accommodations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Accommodation selected",
        description: "Accommodation has been added to your trip and budget.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to select accommodation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const renderStars = (rating: string | null) => {
    if (!rating) return null;
    const ratingNum = parseFloat(rating);
    return (
      <div className="flex items-center">
        {[...Array(5)].map((_, i) => (
          <Star 
            key={i} 
            className={`w-3 h-3 ${i < Math.floor(ratingNum) ? 'text-accent fill-current' : 'text-gray-300'}`} 
          />
        ))}
        <span className="text-xs text-muted-foreground ml-1">{rating}</span>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="accommodation-title">
            <Bed className="w-5 h-5 mr-2" />
            Accommodation
          </CardTitle>
          <Button variant="outline" size="sm" data-testid="button-search-accommodation">
            <Search className="w-4 h-4 mr-1" />
            Browse More
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {accommodations.map((accommodation) => (
            <div 
              key={accommodation.id}
              className={`border rounded-lg overflow-hidden hover:border-primary transition-colors ${accommodation.selected ? 'border-primary bg-primary/5' : 'border-border'}`}
              data-testid={`accommodation-${accommodation.id}`}
            >
              {accommodation.imageUrl && (
                <img 
                  src={accommodation.imageUrl} 
                  alt={accommodation.name}
                  className="w-full h-32 object-cover"
                  data-testid={`accommodation-image-${accommodation.id}`}
                />
              )}
              <div className="p-4">
                <h4 className="font-semibold text-foreground mb-1" data-testid={`accommodation-name-${accommodation.id}`}>
                  {accommodation.name}
                </h4>
                <div className="flex items-center mb-2">
                  {renderStars(accommodation.rating)}
                  <span className="text-xs text-muted-foreground ml-2 flex items-center">
                    <MapPin className="w-3 h-3 mr-1" />
                    {accommodation.location}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">7 nights</span>
                  <div className="text-right">
                    <div className="font-bold text-foreground" data-testid={`accommodation-price-${accommodation.id}`}>
                      ${accommodation.totalPrice}
                    </div>
                    <Button 
                      className={`mt-1 ${accommodation.selected ? 'bg-secondary text-secondary-foreground' : 'bg-secondary text-secondary-foreground'}`}
                      size="sm"
                      onClick={() => selectAccommodationMutation.mutate(accommodation.id)}
                      disabled={selectAccommodationMutation.isPending}
                      data-testid={`button-select-accommodation-${accommodation.id}`}
                    >
                      {accommodation.selected ? 'Selected' : 'Select'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
