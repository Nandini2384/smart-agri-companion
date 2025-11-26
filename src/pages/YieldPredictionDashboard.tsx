import { useState, useEffect } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Calendar, Wheat, CloudRain, Thermometer, AlertCircle, LineChart, BarChart3 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const YieldPredictionDashboard = () => {
  const [selectedCrop, setSelectedCrop] = useState("wheat");
  const [weatherData, setWeatherData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchWeatherData();
  }, []);

  const fetchWeatherData = async () => {
    try {
      setLoading(true);
      // Default location (can be made dynamic based on user's farm location)
      const latitude = 28.6139; // New Delhi coordinates as example
      const longitude = 77.2090;

      const { data, error } = await supabase.functions.invoke('fetch-weather', {
        body: { latitude, longitude }
      });

      if (error) throw error;

      setWeatherData(data);
      console.log('Weather data received:', data);
    } catch (error) {
      console.error('Error fetching weather:', error);
      toast({
        title: "Weather Fetch Error",
        description: "Could not fetch real-time weather data. Using default values.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const crops = [
    {
      id: "wheat",
      name: "Wheat",
      icon: Wheat,
      area: "25 hectares",
      plantedDate: "Nov 15, 2024",
      expectedHarvest: "Apr 10, 2025",
      predictedYield: "4.2 tonnes/ha",
      confidence: 87,
      currentStage: "Vegetative",
      health: "Excellent",
      factors: {
        weather: weatherData?.yieldFactors?.weatherScore || 92,
        soil: 88,
        irrigation: weatherData?.yieldFactors?.rainfall || 85,
        nutrients: 90,
      },
    },
    {
      id: "rice",
      name: "Rice",
      icon: Wheat,
      area: "18 hectares",
      plantedDate: "Oct 20, 2024",
      expectedHarvest: "Mar 15, 2025",
      predictedYield: "5.8 tonnes/ha",
      confidence: 82,
      currentStage: "Flowering",
      health: "Good",
      factors: {
        weather: weatherData?.yieldFactors?.weatherScore || 88,
        soil: 85,
        irrigation: weatherData?.yieldFactors?.rainfall || 92,
        nutrients: 84,
      },
    },
    {
      id: "corn",
      name: "Corn",
      icon: Wheat,
      area: "30 hectares",
      plantedDate: "Dec 1, 2024",
      expectedHarvest: "May 20, 2025",
      predictedYield: "8.5 tonnes/ha",
      confidence: 79,
      currentStage: "Seedling",
      health: "Good",
      factors: {
        weather: weatherData?.yieldFactors?.weatherScore || 85,
        soil: 90,
        irrigation: weatherData?.yieldFactors?.rainfall || 78,
        nutrients: 82,
      },
    },
  ];

  const selectedCropData = crops.find(c => c.id === selectedCrop) || crops[0];
  const Icon = selectedCropData.icon;

  const metrics = [
    {
      icon: TrendingUp,
      title: "Total Predicted Yield",
      value: "356 tonnes",
      status: "Season Est.",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: BarChart3,
      title: "Average Confidence",
      value: "83%",
      status: "High Accuracy",
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      icon: Calendar,
      title: "Next Harvest",
      value: "45 days",
      status: "Rice Field",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: LineChart,
      title: "Yield Trend",
      value: "+12%",
      status: "vs Last Year",
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
  ];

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
            <Badge variant="outline" className="px-4 py-2">
              <span className="relative flex h-2 w-2 mr-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
              </span>
              {loading ? 'Loading...' : 'Live Weather'}
            </Badge>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => {
            const MetricIcon = metric.icon;
            return (
              <Card key={index} className="border-muted">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`${metric.bgColor} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <MetricIcon className={`w-6 h-6 ${metric.color}`} />
                    </div>
                    <Badge variant="outline">{metric.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
                  <span className="text-3xl font-bold text-foreground">{metric.value}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Crop Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Crop</CardTitle>
            <CardDescription>Choose a crop to view detailed yield predictions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 flex-wrap">
              {crops.map((crop) => (
                <Button
                  key={crop.id}
                  variant={selectedCrop === crop.id ? "default" : "outline"}
                  onClick={() => setSelectedCrop(crop.id)}
                  className="flex items-center gap-2"
                >
                  <Wheat className="h-4 w-4" />
                  {crop.name}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detailed Prediction Card */}
        <Card className="border-2 border-primary/50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 w-14 h-14 rounded-lg flex items-center justify-center">
                  <Icon className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">{selectedCropData.name}</CardTitle>
                  <CardDescription>{selectedCropData.area} • {selectedCropData.currentStage} Stage</CardDescription>
                </div>
              </div>
              <Badge className="bg-success">
                {selectedCropData.health}
              </Badge>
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
                      <span className="font-medium">{selectedCropData.plantedDate}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Expected Harvest</span>
                      <span className="font-medium">{selectedCropData.expectedHarvest}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    Yield Prediction
                  </h4>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-2xl font-bold text-foreground">
                          {selectedCropData.predictedYield}
                        </span>
                        <Badge variant="outline">
                          {selectedCropData.confidence}% Confidence
                        </Badge>
                      </div>
                      <Progress value={selectedCropData.confidence} className="h-2" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                  Yield Factors Analysis
                </h4>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <CloudRain className="h-4 w-4 text-accent" />
                        <span className="text-muted-foreground">Weather Conditions</span>
                      </div>
                      <span className="font-medium">{selectedCropData.factors.weather}%</span>
                    </div>
                    <Progress value={selectedCropData.factors.weather} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <Thermometer className="h-4 w-4 text-warning" />
                        <span className="text-muted-foreground">Soil Quality</span>
                      </div>
                      <span className="font-medium">{selectedCropData.factors.soil}%</span>
                    </div>
                    <Progress value={selectedCropData.factors.soil} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <CloudRain className="h-4 w-4 text-primary" />
                        <span className="text-muted-foreground">Irrigation Management</span>
                      </div>
                      <span className="font-medium">{selectedCropData.factors.irrigation}%</span>
                    </div>
                    <Progress value={selectedCropData.factors.irrigation} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-success" />
                        <span className="text-muted-foreground">Nutrient Levels</span>
                      </div>
                      <span className="font-medium">{selectedCropData.factors.nutrients}%</span>
                    </div>
                    <Progress value={selectedCropData.factors.nutrients} className="h-2" />
                  </div>
                </div>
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
                  <Button onClick={fetchWeatherData} variant="outline" className="w-full">
                    Refresh Weather Data
                  </Button>
                </div>
              ) : (
                <div className="text-center py-6 text-muted-foreground">Weather data unavailable</div>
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
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-success/10 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-success mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground">Weather-Based Irrigation</h4>
                    <p className="text-sm text-muted-foreground">
                      {weatherData?.forecast?.rainProbability > 60 
                        ? `Reduce irrigation - ${weatherData.forecast.rainProbability}% rain expected` 
                        : `Increase ${selectedCropData.name.toLowerCase()} irrigation by 15% - low rainfall forecast`}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-accent/10 rounded-lg">
                  <Calendar className="h-5 w-5 text-accent mt-0.5" />
                  <div>
                    <h4 className="font-medium text-foreground">Harvest Window Optimal</h4>
                    <p className="text-sm text-muted-foreground">
                      Based on weather forecasts, harvest around {selectedCropData.expectedHarvest} for best quality
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default YieldPredictionDashboard;
