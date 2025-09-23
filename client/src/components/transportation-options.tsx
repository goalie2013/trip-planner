import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Train, Car, Plane as PlaneIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Transportation } from "@shared/schema";

interface TransportationOptionsProps {
  tripId: string;
}

export default function TransportationOptions({ tripId }: TransportationOptionsProps) {
  const [activeTab, setActiveTab] = useState("train");
  
  const { data: transportation = [] } = useQuery<Transportation[]>({
    queryKey: ["/api/trips", tripId, "transportation"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleTransportationMutation = useMutation({
    mutationFn: async (transportId: string) => {
      return apiRequest("POST", `/api/transportation/${transportId}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "transportation"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Transportation updated",
        description: "Transportation option has been updated in your trip.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update transportation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getIconForType = (type: string) => {
    switch (type) {
      case 'train':
      case 'subway':
        return <Train className="w-4 h-4" />;
      case 'taxi':
      case 'car':
        return <Car className="w-4 h-4" />;
      default:
        return <PlaneIcon className="w-4 h-4" />;
    }
  };

  const filteredTransportation = transportation.filter(t => {
    if (activeTab === "train") return t.type === "train" || t.type === "subway";
    if (activeTab === "taxi") return t.type === "taxi" || t.type === "car";
    return t.type === activeTab;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="transportation-title">
          <Train className="w-5 h-5 mr-2" />
          Local Transportation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="train" data-testid="tab-train">Train/Subway</TabsTrigger>
            <TabsTrigger value="taxi" data-testid="tab-taxi">Taxi/Uber</TabsTrigger>
            <TabsTrigger value="car" data-testid="tab-car">Car Rental</TabsTrigger>
          </TabsList>
          
          <TabsContent value={activeTab} className="mt-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {filteredTransportation.map((transport) => (
                <div 
                  key={transport.id}
                  className={`border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer ${transport.added ? 'border-primary bg-primary/5' : 'border-border'}`}
                  data-testid={`transport-${transport.id}`}
                >
                  <div className="flex items-center mb-2">
                    {getIconForType(transport.type)}
                    <span className="font-medium text-foreground ml-2" data-testid={`transport-name-${transport.id}`}>
                      {transport.name}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3" data-testid={`transport-description-${transport.id}`}>
                    {transport.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-foreground" data-testid={`transport-price-${transport.id}`}>
                      ${transport.price}{transport.duration && `/${transport.duration}`}
                    </span>
                    <Button 
                      className={`${transport.added ? 'bg-secondary text-secondary-foreground' : 'bg-primary text-primary-foreground'}`}
                      size="sm"
                      onClick={() => toggleTransportationMutation.mutate(transport.id)}
                      disabled={toggleTransportationMutation.isPending}
                      data-testid={`button-toggle-transport-${transport.id}`}
                    >
                      {transport.added ? 'Added' : 'Add'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
