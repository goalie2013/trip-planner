import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Settings, RotateCcw } from "lucide-react";
import type { Trip } from "@shared/schema";
import { useState, useEffect } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import {
  TripStatisticsWidget,
  UpcomingTripsWidget,
  BudgetOverviewWidget,
  QuickActionsWidget,
  AllTripsWidget,
  RecentActivityWidget,
} from "@/components/dashboard-widgets";

const DEFAULT_WIDGET_ORDER = [
  "trip-statistics",
  "upcoming-trips",
  "quick-actions",
  "budget-overview",
  "recent-activity",
  "all-trips",
];

export default function Home() {
  const { data: trips = [], isLoading } = useQuery<Trip[]>({
    queryKey: ["/api/trips"],
  });

  const [editMode, setEditMode] = useState(false);
  const [widgetOrder, setWidgetOrder] = useState<string[]>(() => {
    const saved = localStorage.getItem("dashboard-layout");
    return saved ? JSON.parse(saved) : DEFAULT_WIDGET_ORDER;
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    localStorage.setItem("dashboard-layout", JSON.stringify(widgetOrder));
  }, [widgetOrder]);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  function handleResetLayout() {
    setWidgetOrder(DEFAULT_WIDGET_ORDER);
    localStorage.setItem("dashboard-layout", JSON.stringify(DEFAULT_WIDGET_ORDER));
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-card border-b border-border sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <h1 className="text-2xl font-bold text-primary">TripBudget</h1>
            </div>
          </div>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  const widgetComponents: Record<string, React.ReactNode> = {
    "trip-statistics": <TripStatisticsWidget trips={trips} editMode={editMode} />,
    "upcoming-trips": <UpcomingTripsWidget trips={trips} editMode={editMode} />,
    "quick-actions": <QuickActionsWidget editMode={editMode} onNewTrip={() => {}} />,
    "budget-overview": <BudgetOverviewWidget trips={trips} editMode={editMode} />,
    "recent-activity": <RecentActivityWidget trips={trips} editMode={editMode} />,
    "all-trips": <AllTripsWidget trips={trips} editMode={editMode} />,
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary" data-testid="logo">TripBudget</h1>
              <nav className="hidden md:ml-10 md:flex space-x-8">
                <a href="#" className="text-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-trips">My Trips</a>
                <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-discover">Discover</a>
                <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 text-sm font-medium transition-colors" data-testid="nav-help">Help</a>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-muted-foreground hover:text-primary" data-testid="notifications">
                <i className="fas fa-bell text-lg"></i>
              </button>
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center" data-testid="user-avatar">
                <span className="text-primary-foreground text-sm font-medium">JD</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-foreground" data-testid="page-title">My Trips Dashboard</h2>
            <p className="text-muted-foreground mt-2" data-testid="page-description">
              {editMode ? "Drag widgets to customize your dashboard" : "Plan and manage your travel adventures"}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {editMode && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetLayout}
                data-testid="button-reset-layout"
              >
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset Layout
              </Button>
            )}
            <Button
              variant={editMode ? "default" : "outline"}
              size="sm"
              onClick={() => setEditMode(!editMode)}
              data-testid="button-customize-dashboard"
            >
              <Settings className="w-4 h-4 mr-2" />
              {editMode ? "Done" : "Customize"}
            </Button>
          </div>
        </div>

        {editMode && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg">
            <p className="text-sm text-foreground">
              <strong>Edit Mode:</strong> Drag widgets by their grip handles to rearrange your dashboard. Click "Done" when finished.
            </p>
          </div>
        )}

        {/* Dashboard Grid with Drag and Drop */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={widgetOrder} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {widgetOrder.map((widgetId) => (
                <div key={widgetId}>{widgetComponents[widgetId]}</div>
              ))}
            </div>
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
