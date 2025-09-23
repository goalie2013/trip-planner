import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Plane, Car, Bed, MapPin, Fish, Building, Plus } from "lucide-react";

interface ItineraryTimelineProps {
  tripId: string;
}

export default function ItineraryTimeline({ tripId }: ItineraryTimelineProps) {
  // Mock itinerary data - in a real app this would come from API
  const itineraryItems = [
    {
      day: 1,
      date: "March 15",
      activities: [
        { icon: Plane, text: "Flight departure: LAX 8:15 AM", type: "flight" },
        { icon: Car, text: "Airport transfer to hotel", type: "transport" },
        { icon: Bed, text: "Check-in at Park Hyatt Tokyo", type: "accommodation" },
      ]
    },
    {
      day: 2,
      date: "March 16",
      activities: [
        { icon: Building, text: "Visit Tokyo National Museum", type: "activity" },
        { icon: Fish, text: "Lunch at Tsukiji Fish Market", type: "food" },
        { icon: MapPin, text: "Tokyo Skytree observation deck", type: "activity" },
      ]
    },
  ];

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'flight': return 'text-primary';
      case 'transport': return 'text-accent';
      case 'accommodation': return 'text-secondary';
      case 'activity': return 'text-chart-2';
      case 'food': return 'text-chart-3';
      default: return 'text-muted-foreground';
    }
  };

  const getDayColor = (day: number) => {
    const colors = ['bg-primary', 'bg-secondary', 'bg-accent', 'bg-chart-2', 'bg-chart-3'];
    return colors[(day - 1) % colors.length];
  };

  return (
    <Card className="mt-8">
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="itinerary-title">
          <Calendar className="w-5 h-5 mr-2" />
          Trip Itinerary
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {itineraryItems.map((item) => (
            <div key={item.day} className="flex">
              <div className="flex flex-col items-center mr-6">
                <div className={`w-8 h-8 ${getDayColor(item.day)} rounded-full flex items-center justify-center`}>
                  <span className="text-white text-sm font-medium" data-testid={`day-${item.day}`}>{item.day}</span>
                </div>
                {item.day < itineraryItems.length && (
                  <div className="w-px h-16 bg-border mt-2"></div>
                )}
              </div>
              <div className="flex-1">
                <h4 className="font-semibold text-foreground mb-2" data-testid={`day-title-${item.day}`}>
                  Day {item.day} - {item.date}
                </h4>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {item.activities.map((activity, index) => (
                    <div key={index} className="flex items-center">
                      <activity.icon className={`w-4 h-4 mr-2 ${getActivityColor(activity.type)}`} />
                      <span data-testid={`activity-${item.day}-${index}`}>{activity.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
          
          {/* Add more days button */}
          <div className="flex items-center justify-center pt-4">
            <Button variant="outline" data-testid="button-add-day">
              <Plus className="w-4 h-4 mr-2" />
              Add More Days
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
