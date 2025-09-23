import { Button } from "@/components/ui/button";
import { Share, Edit } from "lucide-react";
import type { Trip } from "@shared/schema";

interface TripHeaderProps {
  trip: Trip;
}

export default function TripHeader({ trip }: TripHeaderProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="bg-card rounded-lg shadow-sm border border-border p-6 mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex-1">
          <h2 className="text-3xl font-bold text-foreground mb-2" data-testid="trip-name">{trip.name}</h2>
          <p className="text-muted-foreground" data-testid="trip-details">
            {formatDate(trip.startDate)} - {formatDate(trip.endDate)} • {trip.travelers} traveler{trip.travelers > 1 ? 's' : ''}
          </p>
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
