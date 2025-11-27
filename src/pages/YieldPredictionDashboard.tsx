import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { TrendingUp, Calendar, Wheat, CloudRain, Thermometer, AlertCircle, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const YieldPredictionDashboard = () => {
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  
  // User input state
  const [cropName, setCropName] = useState("");
  const [fieldArea, setFieldArea] = useState("");
  const [plantingDate, setPlantingDate] = useState("");
  const [expectedHarvest, setExpectedHarvest] = useState("");
  const [location, setLocation] = useState("");

  const fetchWeatherData = async () => {
    if (!location) {
      toast({
        title: "Location Required",
        description: "Please enter a location to fetch weather data.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.functions.invoke('fetch-weather', {
        body: { location }
      });

      if (error) throw error;

      setWeatherData(data);
      toast({
        title: "Weather Updated",
        description: "Real-time weather data fetched successfully.",
      });
    } catch (error) {
      console.error('Error fetching weather:', error);
      toast({
        title: "Weather Fetch Error",
        description: "Could not fetch real-time weather data.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate yield factors based on weather data
  const yieldFactors = weatherData ? {
    weather: weatherData.yieldFactors?.weatherScore || 85,
    irrigation: weatherData.yieldFactors?.rainfall || 80,
  } : null;

  // Calculate predicted yield confidence
  const calculateConfidence = () => {
    if (!yieldFactors) return 0;
    return Math.round((yieldFactors.weather + yieldFactors.irrigation) / 2);
  };

  const hasRequiredInputs = cropName && fieldArea && plantingDate && location;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Yield Prediction Dashboard</h2>
            <p className="text-muted-foreground">
              AI-powered crop yield forecasting with real-time weather integration
            </p>
          </div>
          <div className="flex gap-3 items-center">
            {weatherData && (
              <Badge variant="secondary" className="px-4 py-2">
                <Thermometer className="h-4 w-4 mr-2" />
                {weatherData.current.temperature}°C
              </Badge>
            )}
            {weatherData && (
              <Badge variant="outline" className="px-4 py-2">
                <span className="relative flex h-2 w-2 mr-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                </span>
                Live Weather
              </Badge>
            )}
          </div>
        </div>

        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Crop Information</CardTitle>
            <CardDescription>Enter your crop details to get yield predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Crop Name</label>
                <Input
                  placeholder="e.g., Wheat, Rice, Corn"
                  value={cropName}
                  onChange={(e) => setCropName(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Field Area (hectares)</label>
                <Input
                  type="number"
                  placeholder="e.g., 25"
                  value={fieldArea}
                  onChange={(e) => setFieldArea(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Location</label>
                <Input
                  placeholder="e.g., New Delhi, Paris"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Planting Date</label>
                <Input
                  type="date"
                  value={plantingDate}
                  onChange={(e) => setPlantingDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Expected Harvest Date</label>
                <Input
                  type="date"
                  value={expectedHarvest}
                  onChange={(e) => setExpectedHarvest(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={fetchWeatherData} 
                  disabled={!location || loading}
                  className="w-full"
                >
                  {loading ? "Loading..." : "Fetch Weather Data"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {!hasRequiredInputs ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Wheat className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                Please fill in all crop information above to see yield predictions
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Detailed Prediction Card */}
            <Card className="border-2 border-primary/50">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="bg-primary/10 w-14 h-14 rounded-lg flex items-center justify-center">
                      <Wheat className="w-7 h-7 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{cropName}</CardTitle>
                      <CardDescription>{fieldArea} hectares • {location}</CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        Timeline
                      </h4>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Planted Date</span>
                          <span className="font-medium">
                            {plantingDate ? new Date(plantingDate).toLocaleDateString() : 'Not set'}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Expected Harvest</span>
                          <span className="font-medium">
                            {expectedHarvest ? new Date(expectedHarvest).toLocaleDateString() : 'Not set'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold mb-4 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                        Yield Prediction
                      </h4>
                      <div className="space-y-4">
                        {weatherData ? (
                          <div>
                            <div className="flex justify-between mb-2">
                              <span className="text-sm text-muted-foreground">Confidence Score</span>
                              <Badge variant="outline">
                                {calculateConfidence()}% Confidence
                              </Badge>
                            </div>
                            <Progress value={calculateConfidence()} className="h-2" />
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Fetch weather data to see predictions</p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold mb-4 flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-muted-foreground" />
                      Yield Factors Analysis
                    </h4>
                    {yieldFactors ? (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <CloudRain className="h-4 w-4 text-accent" />
                              <span className="text-muted-foreground">Weather Conditions</span>
                            </div>
                            <span className="font-medium">{yieldFactors.weather}%</span>
                          </div>
                          <Progress value={yieldFactors.weather} className="h-2" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-2">
                              <CloudRain className="h-4 w-4 text-primary" />
                              <span className="text-muted-foreground">Irrigation Management</span>
                            </div>
                            <span className="font-medium">{yieldFactors.irrigation}%</span>
                          </div>
                          <Progress value={yieldFactors.irrigation} className="h-2" />
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Fetch weather data to see factor analysis</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weather & Recommendations */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="border-accent">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CloudRain className="h-5 w-5 text-accent" />
                    Real-Time Weather Data
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                    <div className="text-center py-6 text-muted-foreground">Loading weather data...</div>
                  ) : weatherData ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <Thermometer className="h-5 w-5 text-accent" />
                          <div>
                            <p className="text-sm text-muted-foreground">Temperature</p>
                            <p className="font-semibold">{weatherData.current.temperature}°C</p>
                          </div>
                        </div>
                        <span className="text-xs text-muted-foreground capitalize">{weatherData.current.description}</span>
                      </div>
                      <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <CloudRain className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm text-muted-foreground">Rain Forecast</p>
                            <p className="font-semibold">{weatherData.forecast.rainProbability}% chance</p>
                          </div>
                        </div>
                      </div>
                      <Button onClick={fetchWeatherData} variant="outline" className="w-full" disabled={loading}>
                        Refresh Weather Data
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-6">
                      <p className="text-muted-foreground mb-4">No weather data available</p>
                      <Button onClick={fetchWeatherData} disabled={!location}>
                        Fetch Weather Data
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-success">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-success" />
                    AI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {weatherData ? (
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-success/10 rounded-lg">
                        <TrendingUp className="h-5 w-5 text-success mt-0.5" />
                        <div>
                          <h4 className="font-medium text-foreground">Weather-Based Irrigation</h4>
                          <p className="text-sm text-muted-foreground">
                            {weatherData.forecast.rainProbability > 60 
                              ? `Reduce irrigation - ${weatherData.forecast.rainProbability}% rain expected` 
                              : `Monitor irrigation - ${weatherData.forecast.rainProbability}% rain forecast`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3 p-3 bg-accent/10 rounded-lg">
                        <Calendar className="h-5 w-5 text-accent mt-0.5" />
                        <div>
                          <h4 className="font-medium text-foreground">Harvest Planning</h4>
                          <p className="text-sm text-muted-foreground">
                            Monitor weather conditions leading up to {expectedHarvest ? new Date(expectedHarvest).toLocaleDateString() : 'harvest date'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      Fetch weather data to see AI recommendations
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default YieldPredictionDashboard;
