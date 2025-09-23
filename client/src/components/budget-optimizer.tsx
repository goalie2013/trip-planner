import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, ArrowRight } from "lucide-react";
import type { Trip, Expense, Flight, Accommodation, Activity, Transportation } from "@shared/schema";

interface BudgetOptimizerProps {
  tripId: string;
}

export default function BudgetOptimizer({ tripId }: BudgetOptimizerProps) {
  const { data: trip } = useQuery<Trip>({
    queryKey: ["/api/trips", tripId],
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ["/api/trips", tripId, "expenses"],
  });

  const { data: flights = [] } = useQuery<Flight[]>({
    queryKey: ["/api/trips", tripId, "flights"],
  });

  const { data: accommodations = [] } = useQuery<Accommodation[]>({
    queryKey: ["/api/trips", tripId, "accommodations"],
  });

  const { data: activities = [] } = useQuery<Activity[]>({
    queryKey: ["/api/trips", tripId, "activities"],
  });

  const { data: transportation = [] } = useQuery<Transportation[]>({
    queryKey: ["/api/trips", tripId, "transportation"],
  });

  if (!trip) return null;

  // Calculate budget status
  const totalBudget = parseFloat(trip.totalBudget);
  const totalSpent = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);
  const remaining = totalBudget - totalSpent;
  const isOverBudget = remaining < 0;
  const budgetUtilization = (totalSpent / totalBudget) * 100;

  // Find selected items
  const selectedFlight = flights.find(f => f.selected);
  const selectedAccommodation = accommodations.find(a => a.selected);
  const addedActivities = activities.filter(a => a.added);
  const addedTransportation = transportation.filter(t => t.added);

  // Generate optimization suggestions
  const generateFlightSuggestions = () => {
    if (!selectedFlight) return null;
    const cheaperFlights = flights
      .filter(f => f.id !== selectedFlight.id && parseFloat(f.price) < parseFloat(selectedFlight.price))
      .sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
    
    return cheaperFlights.slice(0, 2).map(flight => ({
      type: 'flight',
      item: flight,
      savings: parseFloat(selectedFlight.price) - parseFloat(flight.price),
      description: `Switch to ${flight.airline} ${flight.flightNumber}`,
      impact: flight.stops > 0 ? 'Has stops' : 'Direct flight'
    }));
  };

  const generateAccommodationSuggestions = () => {
    if (!selectedAccommodation) return null;
    const cheaperAccommodations = accommodations
      .filter(a => a.id !== selectedAccommodation.id && parseFloat(a.totalPrice) < parseFloat(selectedAccommodation.totalPrice))
      .sort((a, b) => parseFloat(a.totalPrice) - parseFloat(b.totalPrice));
    
    return cheaperAccommodations.slice(0, 2).map(accommodation => ({
      type: 'accommodation',
      item: accommodation,
      savings: parseFloat(selectedAccommodation.totalPrice) - parseFloat(accommodation.totalPrice),
      description: `Switch to ${accommodation.name}`,
      impact: accommodation.rating ? `${accommodation.rating}★ rating` : 'Alternative option'
    }));
  };

  const generateActivitySuggestions = () => {
    const expensiveActivities = addedActivities
      .filter(a => parseFloat(a.price) > 50)
      .sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
    
    return expensiveActivities.slice(0, 3).map(activity => ({
      type: 'activity',
      item: activity,
      savings: parseFloat(activity.price),
      description: `Remove ${activity.name}`,
      impact: `Save $${activity.price} from activities budget`
    }));
  };

  const flightSuggestions = generateFlightSuggestions() || [];
  const accommodationSuggestions = generateAccommodationSuggestions() || [];
  const activitySuggestions = generateActivitySuggestions();

  const allSuggestions = [...flightSuggestions, ...accommodationSuggestions, ...activitySuggestions]
    .sort((a, b) => b.savings - a.savings);

  const getBudgetStatus = () => {
    if (isOverBudget) {
      return {
        status: 'over',
        icon: AlertTriangle,
        color: 'text-destructive',
        bgColor: 'bg-destructive/10',
        message: `Over budget by $${Math.abs(remaining).toLocaleString()}`
      };
    } else if (budgetUtilization > 90) {
      return {
        status: 'warning',
        icon: TrendingUp,
        color: 'text-accent',
        bgColor: 'bg-accent/10',
        message: `${budgetUtilization.toFixed(0)}% of budget used`
      };
    } else {
      return {
        status: 'good',
        icon: CheckCircle,
        color: 'text-secondary',
        bgColor: 'bg-secondary/10',
        message: `${budgetUtilization.toFixed(0)}% of budget used`
      };
    }
  };

  const budgetStatus = getBudgetStatus();
  const StatusIcon = budgetStatus.icon;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center" data-testid="budget-optimizer-title">
          <TrendingUp className="w-5 h-5 mr-2" />
          Budget Optimizer
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Budget Status Alert */}
        <Alert className={budgetStatus.bgColor}>
          <StatusIcon className={`h-4 w-4 ${budgetStatus.color}`} />
          <AlertDescription className={budgetStatus.color}>
            {budgetStatus.message}
            {isOverBudget && " - Consider the optimization suggestions below."}
          </AlertDescription>
        </Alert>

        {/* Optimization Tabs */}
        <Tabs defaultValue="suggestions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="suggestions" data-testid="tab-suggestions">
              Suggestions {allSuggestions.length > 0 && `(${allSuggestions.length})`}
            </TabsTrigger>
            <TabsTrigger value="analysis" data-testid="tab-analysis">Budget Analysis</TabsTrigger>
          </TabsList>
          
          <TabsContent value="suggestions" className="space-y-4">
            {allSuggestions.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-secondary mx-auto mb-4" />
                <h3 className="font-medium text-foreground">Great Budget Management!</h3>
                <p className="text-muted-foreground">No optimization suggestions at this time.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {allSuggestions.map((suggestion, index) => (
                  <div 
                    key={index}
                    className="border rounded-lg p-4 space-y-2"
                    data-testid={`suggestion-${index}`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">{suggestion.description}</h4>
                        <p className="text-sm text-muted-foreground">{suggestion.impact}</p>
                      </div>
                      <div className="text-right">
                        <Badge className="bg-secondary text-secondary-foreground">
                          <TrendingDown className="w-3 h-3 mr-1" />
                          Save ${suggestion.savings.toLocaleString()}
                        </Badge>
                      </div>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      data-testid={`button-apply-${index}`}
                    >
                      Apply Suggestion <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="analysis" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-foreground" data-testid="total-budget-analysis">
                  ${totalBudget.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Total Budget</div>
              </div>
              <div className="text-center p-4 bg-muted rounded-lg">
                <div className="text-2xl font-bold text-foreground" data-testid="potential-savings">
                  ${allSuggestions.reduce((sum, s) => sum + s.savings, 0).toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground">Potential Savings</div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-foreground">Category Breakdown</h4>
              {['flights', 'hotels', 'transport', 'activities', 'food', 'other'].map(category => {
                const categoryExpenses = expenses.filter(e => e.category === category);
                const categoryTotal = categoryExpenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
                const categoryPercentage = totalSpent > 0 ? (categoryTotal / totalSpent) * 100 : 0;
                
                if (categoryTotal === 0) return null;
                
                return (
                  <div key={category} className="flex justify-between items-center">
                    <span className="text-sm font-medium capitalize">{category}</span>
                    <div className="text-right">
                      <span className="text-sm font-medium">${categoryTotal.toLocaleString()}</span>
                      <span className="text-xs text-muted-foreground ml-2">
                        ({categoryPercentage.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}