import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ExpenseForm from "@/components/expense-form";
import CitiesManagement from "@/components/cities-management";
import type { Expense } from "@shared/schema";

interface BudgetTrackerProps {
  tripId: string;
}

export default function BudgetTracker({ tripId }: BudgetTrackerProps) {
  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ["/api/trips", tripId, "expenses"],
  });

  // Calculate totals by category
  const categoryTotals = expenses.reduce((acc, expense) => {
    const amount = parseFloat(expense.amount);
    acc[expense.category] = (acc[expense.category] || 0) + amount;
    return acc;
  }, {} as Record<string, number>);

  const totalSpent = Object.values(categoryTotals).reduce((sum, amount) => sum + amount, 0);
  const totalBudget = 3500; // This would come from trip data
  const remaining = totalBudget - totalSpent;
  const spentPercentage = Math.round((totalSpent / totalBudget) * 100);

  const categories = [
    { key: 'flights', name: 'Flights', color: 'bg-primary', amount: categoryTotals.flights || 0 },
    { key: 'hotels', name: 'Hotels', color: 'bg-secondary', amount: categoryTotals.hotels || 0 },
    { key: 'transport', name: 'Transport', color: 'bg-accent', amount: categoryTotals.transport || 0 },
    { key: 'activities', name: 'Activities', color: 'bg-muted-foreground', amount: categoryTotals.activities || 0 },
    { key: 'food', name: 'Food', color: 'bg-chart-2', amount: categoryTotals.food || 0 },
    { key: 'other', name: 'Other', color: 'bg-chart-5', amount: categoryTotals.other || 0 },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle data-testid="budget-title">Budget Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Total Budget</span>
              <span className="font-medium text-foreground" data-testid="total-budget">${totalBudget.toLocaleString()}</span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div 
                className="budget-progress h-3 rounded-full transition-all duration-500" 
                style={{ width: `${Math.min(spentPercentage, 100)}%` }}
                data-testid="budget-progress"
              ></div>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-muted-foreground" data-testid="spent-amount">Spent: ${totalSpent.toLocaleString()}</span>
              <span className="text-muted-foreground" data-testid="remaining-amount">Remaining: ${remaining.toLocaleString()}</span>
            </div>
          </div>
          
          {/* Budget Categories */}
          <div className="space-y-3">
            {categories.map((category) => (
              <div key={category.key} className="flex justify-between items-center">
                <div className="flex items-center">
                  <div className={`w-3 h-3 ${category.color} rounded-full mr-3`}></div>
                  <span className="text-sm font-medium" data-testid={`category-${category.key}`}>{category.name}</span>
                </div>
                <span className="text-sm font-medium" data-testid={`amount-${category.key}`}>${category.amount.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <CitiesManagement tripId={tripId} />

      <ExpenseForm tripId={tripId} />
    </div>
  );
}
