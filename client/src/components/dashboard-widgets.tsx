import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Plus,
  MapPin,
  Calendar,
  DollarSign,
  Clock,
  Map,
  FileText,
  TrendingUp,
  GripVertical,
} from "lucide-react";
import type { Trip } from "@shared/schema";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface WidgetWrapperProps {
  id: string;
  children: React.ReactNode;
  editMode: boolean;
}

function WidgetWrapper({ id, children, editMode }: WidgetWrapperProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.95 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      {editMode && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-4 right-4 z-10 cursor-grab active:cursor-grabbing p-1 rounded bg-muted hover:bg-muted/80 transition-colors"
          data-testid={`drag-handle-${id}`}
        >
          <GripVertical className="w-5 h-5 text-muted-foreground" />
        </div>
      )}
      <div className={editMode ? "border-2 border-dashed border-primary/50" : ""}>
        {children}
      </div>
    </div>
  );
}

interface TripStatisticsWidgetProps {
  trips: Trip[];
  editMode: boolean;
}

export function TripStatisticsWidget({ trips, editMode }: TripStatisticsWidgetProps) {
  const totalTrips = trips.length;
  const destinations = new Set(trips.map(t => t.destination)).size;
  const totalSpent = trips.reduce((sum, trip) => sum + (trip.totalBudget || 0), 0);
  const avgDuration = trips.length > 0 
    ? Math.round(trips.reduce((sum, trip) => {
        const start = new Date(trip.startDate);
        const end = new Date(trip.endDate);
        return sum + Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      }, 0) / trips.length)
    : 0;

  const stats = [
    { label: "Total Trips", value: totalTrips, icon: MapPin, color: "text-blue-600" },
    { label: "Destinations", value: destinations, icon: Map, color: "text-green-600" },
    { label: "Total Spent", value: `$${totalSpent.toLocaleString()}`, icon: DollarSign, color: "text-purple-600" },
    { label: "Avg Duration", value: `${avgDuration}d`, icon: Clock, color: "text-orange-600" },
  ];

  return (
    <WidgetWrapper id="trip-statistics" editMode={editMode}>
      <Card className="h-full" data-testid="widget-trip-statistics">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Trip Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="p-4 bg-muted/50 rounded-lg" data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}>
                <stat.icon className={`w-5 h-5 mb-2 ${stat.color}`} />
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}

interface UpcomingTripsWidgetProps {
  trips: Trip[];
  editMode: boolean;
}

export function UpcomingTripsWidget({ trips, editMode }: UpcomingTripsWidgetProps) {
  const upcomingTrips = trips
    .filter(trip => new Date(trip.startDate) >= new Date())
    .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
    .slice(0, 3);

  return (
    <WidgetWrapper id="upcoming-trips" editMode={editMode}>
      <Card className="h-full" data-testid="widget-upcoming-trips">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Upcoming Trips</CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-upcoming-trips">
              <Calendar className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No upcoming trips</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingTrips.map((trip) => (
                <Link key={trip.id} href={`/trip/${trip.id}`}>
                  <div className="p-4 border border-border rounded-lg hover:border-primary transition-colors cursor-pointer" data-testid={`upcoming-trip-${trip.id}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-foreground">{trip.name}</h4>
                      <span className="text-sm font-medium text-primary">${trip.totalBudget}</span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground mb-1">
                      <MapPin className="w-4 h-4 mr-1" />
                      {trip.destination}
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 mr-1" />
                      {trip.startDate} - {trip.endDate}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}

interface BudgetOverviewWidgetProps {
  trips: Trip[];
  editMode: boolean;
}

export function BudgetOverviewWidget({ trips, editMode }: BudgetOverviewWidgetProps) {
  const totalBudget = trips.reduce((sum, trip) => sum + (trip.totalBudget || 0), 0);
  const averageBudget = trips.length > 0 ? totalBudget / trips.length : 0;
  const highestBudget = trips.length > 0 ? Math.max(...trips.map(t => t.totalBudget || 0)) : 0;

  return (
    <WidgetWrapper id="budget-overview" editMode={editMode}>
      <Card className="h-full" data-testid="widget-budget-overview">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Budget Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Total Budget</span>
              <span className="text-xl font-bold text-foreground" data-testid="total-budget">${totalBudget.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Average per Trip</span>
              <span className="text-xl font-bold text-foreground" data-testid="average-budget">${Math.round(averageBudget).toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center p-4 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Highest Budget</span>
              <span className="text-xl font-bold text-foreground" data-testid="highest-budget">${highestBudget.toLocaleString()}</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}

interface QuickActionsWidgetProps {
  editMode: boolean;
  onNewTrip: () => void;
}

export function QuickActionsWidget({ editMode, onNewTrip }: QuickActionsWidgetProps) {
  const actions = [
    { label: "Plan Trip", icon: Plus, onClick: onNewTrip, testId: "action-plan-trip" },
    { label: "View Map", icon: Map, onClick: () => {}, testId: "action-view-map" },
    { label: "Add Expense", icon: DollarSign, onClick: () => {}, testId: "action-add-expense" },
    { label: "Export Data", icon: FileText, onClick: () => {}, testId: "action-export-data" },
  ];

  return (
    <WidgetWrapper id="quick-actions" editMode={editMode}>
      <Card className="h-full" data-testid="widget-quick-actions">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {actions.map((action) => (
              <Button
                key={action.label}
                variant="outline"
                className="h-20 flex flex-col items-center justify-center gap-2"
                onClick={action.onClick}
                data-testid={action.testId}
              >
                <action.icon className="w-5 h-5" />
                <span className="text-sm">{action.label}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}

interface AllTripsWidgetProps {
  trips: Trip[];
  editMode: boolean;
}

export function AllTripsWidget({ trips, editMode }: AllTripsWidgetProps) {
  return (
    <WidgetWrapper id="all-trips" editMode={editMode}>
      <Card className="h-full" data-testid="widget-all-trips">
        <CardHeader>
          <CardTitle className="text-lg font-medium">All Trips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {trips.map((trip) => (
              <Link key={trip.id} href={`/trip/${trip.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border border-border" data-testid={`trip-card-${trip.id}`}>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-foreground mb-2">{trip.name}</h4>
                    <div className="flex items-center text-sm text-muted-foreground mb-1">
                      <MapPin className="w-3 h-3 mr-1" />
                      <span>{trip.destination}</span>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground mb-2">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{trip.startDate} - {trip.endDate}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-border">
                      <span className="text-xs text-muted-foreground">Budget</span>
                      <span className="font-semibold text-foreground">${trip.totalBudget}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}

interface RecentActivityWidgetProps {
  trips: Trip[];
  editMode: boolean;
}

export function RecentActivityWidget({ trips, editMode }: RecentActivityWidgetProps) {
  const recentTrips = trips
    .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
    .slice(0, 5);

  return (
    <WidgetWrapper id="recent-activity" editMode={editMode}>
      <Card className="h-full" data-testid="widget-recent-activity">
        <CardHeader>
          <CardTitle className="text-lg font-medium">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          {recentTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <TrendingUp className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTrips.map((trip, index) => (
                <div key={trip.id} className="flex items-start gap-3" data-testid={`recent-activity-${trip.id}`}>
                  <div className="w-2 h-2 mt-2 rounded-full bg-primary"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{trip.name}</p>
                    <p className="text-xs text-muted-foreground">{trip.destination} • {trip.startDate}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </WidgetWrapper>
  );
}
