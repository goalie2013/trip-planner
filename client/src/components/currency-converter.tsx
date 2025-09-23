import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, DollarSign, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CurrencyConverterProps {
  tripId: string;
}

interface ExchangeRates {
  [key: string]: number;
}

interface ExchangeRateResponse {
  amount: number;
  base: string;
  date: string;
  rates: ExchangeRates;
}

const POPULAR_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$' },
  { code: 'MXN', name: 'Mexican Peso', symbol: '$' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$' },
];

export default function CurrencyConverter({ tripId }: CurrencyConverterProps) {
  const [baseCurrency, setBaseCurrency] = useState('USD');
  const [targetCurrency, setTargetCurrency] = useState('EUR');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch exchange rates
  const { data: exchangeData, isLoading, refetch } = useQuery<ExchangeRateResponse>({
    queryKey: ['exchange-rates', baseCurrency],
    queryFn: async () => {
      const response = await fetch(`https://api.frankfurter.dev/v1/latest?base=${baseCurrency}`);
      if (!response.ok) {
        throw new Error('Failed to fetch exchange rates');
      }
      const data = await response.json();
      setLastUpdated(new Date());
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
  });

  // Refresh rates manually
  const refreshMutation = useMutation({
    mutationFn: async () => {
      await refetch();
    },
    onSuccess: () => {
      toast({
        title: "Exchange rates updated",
        description: "Latest currency exchange rates have been fetched.",
      });
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Failed to fetch latest exchange rates. Please try again.",
        variant: "destructive",
      });
    },
  });

  const convertAmount = (amount: number, fromCurrency: string, toCurrency: string): number => {
    if (!exchangeData || fromCurrency === toCurrency) return amount;
    
    // If base currency is the source, direct conversion
    if (fromCurrency === baseCurrency) {
      return amount * (exchangeData.rates[toCurrency] || 1);
    }
    
    // If target currency is the base, inverse conversion
    if (toCurrency === baseCurrency) {
      return amount / (exchangeData.rates[fromCurrency] || 1);
    }
    
    // Cross-rate conversion (via base currency)
    const toBase = amount / (exchangeData.rates[fromCurrency] || 1);
    return toBase * (exchangeData.rates[toCurrency] || 1);
  };

  const formatCurrency = (amount: number, currencyCode: string): string => {
    const currency = POPULAR_CURRENCIES.find(c => c.code === currencyCode);
    const symbol = currency?.symbol || currencyCode;
    
    if (currencyCode === 'JPY' || currencyCode === 'KRW') {
      return `${symbol}${Math.round(amount).toLocaleString()}`;
    }
    
    return `${symbol}${amount.toLocaleString(undefined, { 
      minimumFractionDigits: 2, 
      maximumFractionDigits: 2 
    })}`;
  };

  const getExchangeRate = (from: string, to: string): number => {
    if (from === to) return 1;
    return convertAmount(1, from, to);
  };

  // Example conversions for common amounts
  const exampleAmounts = [100, 500, 1000, 5000];

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center" data-testid="currency-converter-title">
            <DollarSign className="w-5 h-5 mr-2" />
            Currency Converter
          </CardTitle>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => refreshMutation.mutate()}
            disabled={refreshMutation.isPending}
            data-testid="button-refresh-rates"
          >
            {refreshMutation.isPending ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <RefreshCw className="w-3 h-3" />
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Currency Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">From</label>
            <Select value={baseCurrency} onValueChange={setBaseCurrency}>
              <SelectTrigger data-testid="select-base-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POPULAR_CURRENCIES.map(currency => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.code} - {currency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">To</label>
            <Select value={targetCurrency} onValueChange={setTargetCurrency}>
              <SelectTrigger data-testid="select-target-currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {POPULAR_CURRENCIES.map(currency => (
                  <SelectItem key={currency.code} value={currency.code}>
                    {currency.symbol} {currency.code} - {currency.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Exchange Rate Display */}
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading exchange rates...</span>
          </div>
        ) : exchangeData ? (
          <div className="space-y-4">
            {/* Current Rate */}
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-foreground" data-testid="exchange-rate">
                1 {baseCurrency} = {getExchangeRate(baseCurrency, targetCurrency).toFixed(4)} {targetCurrency}
              </div>
              {lastUpdated && (
                <div className="text-xs text-muted-foreground mt-1">
                  Last updated: {lastUpdated.toLocaleTimeString()}
                </div>
              )}
            </div>

            {/* Quick Conversion Examples */}
            <div>
              <h4 className="font-medium text-foreground mb-3">Quick Conversions</h4>
              <div className="grid grid-cols-2 gap-2">
                {exampleAmounts.map(amount => (
                  <div 
                    key={amount}
                    className="flex justify-between items-center p-2 bg-muted rounded text-sm"
                    data-testid={`conversion-${amount}`}
                  >
                    <span>{formatCurrency(amount, baseCurrency)}</span>
                    <span className="font-medium">
                      {formatCurrency(convertAmount(amount, baseCurrency, targetCurrency), targetCurrency)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Additional Popular Rates */}
            <div>
              <h4 className="font-medium text-foreground mb-3">Popular Rates ({baseCurrency})</h4>
              <div className="space-y-2">
                {['EUR', 'GBP', 'JPY', 'CAD'].filter(curr => curr !== baseCurrency).slice(0, 3).map(currency => {
                  const rate = getExchangeRate(baseCurrency, currency);
                  return (
                    <div key={currency} className="flex justify-between items-center">
                      <span className="text-sm">{currency}</span>
                      <Badge variant="outline" data-testid={`rate-${currency}`}>
                        {rate.toFixed(4)}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            Failed to load exchange rates. Please try refreshing.
          </div>
        )}
      </CardContent>
    </Card>
  );
}