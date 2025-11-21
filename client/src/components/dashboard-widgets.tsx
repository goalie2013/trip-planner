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
          className="absolute top-2 right-2 z-20 cursor-grab active:cursor-grabbing p-2 rounded-lg bg-gradient-to-br from-blue-500/90 to-purple-500/90 hover:from-blue-600/90 hover:to-purple-600/90 shadow-lg transition-all"
          data-testid={`drag-handle-${id}`}
        >
          <GripVertical className="w-5 h-5 text-white" />
        </div>
      )}
      <div className={editMode ? "border-[3px] border-dashed border-primary rounded-xl p-0.5 bg-primary/5" : ""}>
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
    { label: "Total Trips", value: totalTrips, icon: MapPin, gradient: "from-blue-500 to-cyan-500" },
    { label: "Destinations", value: destinations, icon: Map, gradient: "from-green-500 to-emerald-500" },
    { label: "Total Spent", value: `$${totalSpent.toLocaleString()}`, icon: DollarSign, gradient: "from-purple-500 to-pink-500" },
    { label: "Avg Duration", value: `${avgDuration}d`, icon: Clock, gradient: "from-orange-500 to-red-500" },
  ];

  return (
    <WidgetWrapper id="trip-statistics" editMode={editMode}>
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-trip-statistics">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Trip Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {stats.map((stat) => (
              <div 
                key={stat.label} 
                className={`relative overflow-hidden p-4 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-md hover:shadow-lg transition-all duration-300 hover:scale-105 group`}
                data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
              >
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                <div className="relative z-10">
                  <stat.icon className="w-5 h-5 mb-2 text-white/90" />
                  <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-xs font-medium text-white/80">{stat.label}</div>
                </div>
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
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-upcoming-trips">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Upcoming Trips
          </CardTitle>
        </CardHeader>
        <CardContent>
          {upcomingTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-upcoming-trips">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                <Calendar className="w-8 h-8 text-blue-500" />
              </div>
              <p className="text-sm font-medium">No upcoming trips</p>
            </div>
          ) : (
            <div className="space-y-3">
              {upcomingTrips.map((trip, index) => (
                <Link key={trip.id} href={`/trip/${trip.id}`}>
                  <div 
                    className="group relative overflow-hidden p-4 rounded-xl bg-gradient-to-br from-background to-muted/30 border border-border/50 hover:border-primary/50 hover:shadow-md transition-all duration-300 cursor-pointer"
                    data-testid={`upcoming-trip-${trip.id}`}
                  >
                    <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-500"></div>
                    <div className="relative z-10">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors">{trip.name}</h4>
                        <span className="px-2 py-1 text-xs font-bold rounded-full bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-sm">
                          ${trip.totalBudget}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <MapPin className="w-4 h-4 mr-1.5 text-primary/70" />
                        <span className="font-medium">{trip.destination}</span>
                      </div>
                      <div className="flex items-center text-xs text-muted-foreground">
                        <Calendar className="w-3.5 h-3.5 mr-1.5" />
                        {trip.startDate} - {trip.endDate}
                      </div>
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

  const budgetItems = [
    { label: "Total Budget", value: totalBudget, gradient: "from-indigo-500 to-blue-500", testId: "total-budget" },
    { label: "Average per Trip", value: Math.round(averageBudget), gradient: "from-violet-500 to-purple-500", testId: "average-budget" },
    { label: "Highest Budget", value: highestBudget, gradient: "from-fuchsia-500 to-pink-500", testId: "highest-budget" },
  ];

  return (
    <WidgetWrapper id="budget-overview" editMode={editMode}>
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-budget-overview">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Budget Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {budgetItems.map((item) => (
              <div 
                key={item.label}
                className="group relative overflow-hidden p-4 rounded-xl bg-gradient-to-br from-background to-muted/30 border border-border/50 hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-3">
                    <div className={`w-1 h-12 rounded-full bg-gradient-to-b ${item.gradient} shadow-lg`}></div>
                    <span className="text-sm font-medium text-muted-foreground">{item.label}</span>
                  </div>
                  <span 
                    className={`text-2xl font-bold bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent`}
                    data-testid={item.testId}
                  >
                    ${item.value.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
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
    { label: "Plan Trip", icon: Plus, onClick: onNewTrip, testId: "action-plan-trip", gradient: "from-blue-500 to-cyan-500" },
    { label: "View Map", icon: Map, onClick: () => {}, testId: "action-view-map", gradient: "from-green-500 to-teal-500" },
    { label: "Add Expense", icon: DollarSign, onClick: () => {}, testId: "action-add-expense", gradient: "from-purple-500 to-pink-500" },
    { label: "Export Data", icon: FileText, onClick: () => {}, testId: "action-export-data", gradient: "from-orange-500 to-amber-500" },
  ];

  return (
    <WidgetWrapper id="quick-actions" editMode={editMode}>
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-quick-actions">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {actions.map((action) => (
              <button
                key={action.label}
                onClick={action.onClick}
                data-testid={action.testId}
                className={`group relative overflow-hidden h-20 flex flex-col items-center justify-center gap-2 rounded-xl bg-gradient-to-br ${action.gradient} hover:shadow-lg transition-all duration-300 hover:scale-105 border-0`}
              >
                <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
                <div className="relative z-10 flex flex-col items-center">
                  <action.icon className="w-5 h-5 text-white mb-1" />
                  <span className="text-xs font-semibold text-white">{action.label}</span>
                </div>
              </button>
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
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-all-trips">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            All Trips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {trips.map((trip) => (
              <Link key={trip.id} href={`/trip/${trip.id}`}>
                <div 
                  className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-background to-muted/30 border border-border/50 hover:border-primary/50 hover:shadow-md transition-all duration-300 cursor-pointer"
                  data-testid={`trip-card-${trip.id}`}
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-full blur-xl group-hover:scale-150 transition-transform duration-500"></div>
                  <div className="relative z-10 p-4">
                    <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-2">{trip.name}</h4>
                    <div className="flex items-center text-xs text-muted-foreground mb-1.5">
                      <MapPin className="w-3 h-3 mr-1 text-primary/70" />
                      <span>{trip.destination}</span>
                    </div>
                    <div className="flex items-center text-xs text-muted-foreground mb-3">
                      <Calendar className="w-3 h-3 mr-1" />
                      <span>{trip.startDate} - {trip.endDate}</span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-border/30">
                      <span className="text-xs font-medium text-muted-foreground">Budget</span>
                      <span className="text-sm font-bold bg-gradient-to-r from-green-500 to-emerald-500 bg-clip-text text-transparent">
                        ${trip.totalBudget}
                      </span>
                    </div>
                  </div>
                </div>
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

  const gradients = [
    "from-blue-500 to-cyan-500",
    "from-purple-500 to-pink-500",
    "from-green-500 to-emerald-500",
    "from-orange-500 to-red-500",
    "from-indigo-500 to-violet-500",
  ];

  return (
    <WidgetWrapper id="recent-activity" editMode={editMode}>
      <Card className="h-full border-0 shadow-lg bg-gradient-to-br from-card to-card/50 backdrop-blur-sm" data-testid="widget-recent-activity">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentTrips.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-orange-500" />
              </div>
              <p className="text-sm font-medium">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTrips.map((trip, index) => (
                <div 
                  key={trip.id} 
                  className="group flex items-start gap-3 p-3 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer" 
                  data-testid={`recent-activity-${trip.id}`}
                >
                  <div className={`w-2 h-2 mt-2 rounded-full bg-gradient-to-br ${gradients[index % gradients.length]} shadow-md`}></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors truncate">{trip.name}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" />
                      {trip.destination} • {trip.startDate}
                    </p>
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
