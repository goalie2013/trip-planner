import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Plus, Clock, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Activity } from "@shared/schema";

interface AttractionsProps {
  tripId: string;
}

export default function Attractions({ tripId }: AttractionsProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    category: "",
  });

  const { data: activities = [] } = useQuery<Activity[]>({
    queryKey: ["/api/trips", tripId, "activities"],
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const toggleActivityMutation = useMutation({
    mutationFn: async (activityId: string) => {
      return apiRequest("POST", `/api/activities/${activityId}/toggle`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "activities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "expenses"] });
      toast({
        title: "Activity updated",
        description: "Activity has been updated in your trip.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update activity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addActivityMutation = useMutation({
    mutationFn: async (activityData: typeof formData) => {
      return apiRequest("POST", `/api/trips/${tripId}/activities`, {
        ...activityData,
        added: 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips", tripId, "activities"] });
      setFormData({ name: "", description: "", price: "", duration: "", category: "" });
      setIsDialogOpen(false);
      toast({
        title: "Activity added",
        description: "Custom activity has been added to your options.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add activity. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.category) {
      toast({
        title: "Missing information",
        description: "Please fill in required fields.",
        variant: "destructive",
      });
      return;
    }
    addActivityMutation.mutate(formData);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="attractions-title">
            <MapPin className="w-5 h-5 mr-2" />
            Attractions & Activities
          </CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-add-custom">
                <Plus className="w-4 h-4 mr-1" />
                Add Custom
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-add-activity">
              <DialogHeader>
                <DialogTitle>Add Custom Activity</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="activity-name">Name *</Label>
                  <Input
                    id="activity-name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Private Sushi Class"
                    data-testid="input-activity-name"
                  />
                </div>
                <div>
                  <Label htmlFor="activity-description">Description</Label>
                  <Textarea
                    id="activity-description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Brief description of the activity"
                    data-testid="textarea-activity-description"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="activity-price">Price * ($)</Label>
                    <Input
                      id="activity-price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      placeholder="0.00"
                      data-testid="input-activity-price"
                    />
                  </div>
                  <div>
                    <Label htmlFor="activity-duration">Duration</Label>
                    <Input
                      id="activity-duration"
                      value={formData.duration}
                      onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                      placeholder="e.g., 2 hours"
                      data-testid="input-activity-duration"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="activity-category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}>
                    <SelectTrigger data-testid="select-activity-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="museum">Museum</SelectItem>
                      <SelectItem value="attraction">Attraction</SelectItem>
                      <SelectItem value="tour">Tour</SelectItem>
                      <SelectItem value="food">Food & Dining</SelectItem>
                      <SelectItem value="entertainment">Entertainment</SelectItem>
                      <SelectItem value="outdoor">Outdoor</SelectItem>
                      <SelectItem value="culture">Culture</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} data-testid="button-cancel">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={addActivityMutation.isPending} data-testid="button-save-activity">
                    {addActivityMutation.isPending ? "Adding..." : "Add Activity"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activities.map((activity) => (
            <div 
              key={activity.id}
              className={`border rounded-lg overflow-hidden hover:border-primary transition-colors relative ${activity.added ? 'border-primary bg-primary/5' : 'border-border'}`}
              data-testid={`activity-${activity.id}`}
            >
              {activity.added && (
                <button
                  onClick={() => toggleActivityMutation.mutate(activity.id)}
                  disabled={toggleActivityMutation.isPending}
                  className="absolute top-2 right-2 z-10 bg-destructive/90 hover:bg-destructive text-destructive-foreground rounded-full p-1 transition-colors shadow-md"
                  data-testid={`button-remove-activity-${activity.id}`}
                  title="Remove from trip"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              {activity.imageUrl && (
                <img 
                  src={activity.imageUrl} 
                  alt={activity.name}
                  className="w-full h-24 object-cover"
                  data-testid={`activity-image-${activity.id}`}
                />
              )}
              <div className="p-4">
                <h4 className="font-semibold text-foreground mb-1" data-testid={`activity-name-${activity.id}`}>
                  {activity.name}
                </h4>
                <p className="text-sm text-muted-foreground mb-2" data-testid={`activity-description-${activity.id}`}>
                  {activity.description}
                </p>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {activity.duration}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-foreground" data-testid={`activity-price-${activity.id}`}>
                      ${parseFloat(activity.price).toLocaleString()}
                    </span>
                    {!activity.added && (
                      <Button 
                        className="bg-accent text-accent-foreground"
                        size="sm"
                        onClick={() => toggleActivityMutation.mutate(activity.id)}
                        disabled={toggleActivityMutation.isPending}
                        data-testid={`button-toggle-activity-${activity.id}`}
                      >
                        Add
                      </Button>
                    )}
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
