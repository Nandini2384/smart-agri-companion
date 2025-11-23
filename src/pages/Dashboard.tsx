import DashboardLayout from "@/components/DashboardLayout";
import AnalysisSelector from "@/components/AnalysisSelector";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Thermometer, Droplets, Cloud, CloudRain, Sun, Wind, Gauge, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const Dashboard = () => {
  // Mock real-time farm data
  const environmentalData = [
    {
      icon: Thermometer,
      title: "Temperature",
      value: "24.5°C",
      status: "Optimal",
      statusColor: "bg-success",
      change: "+2.1°C",
      bgColor: "bg-destructive/10",
      iconColor: "text-destructive",
    },
    {
      icon: Droplets,
      title: "Farm Humidity",
      value: "68%",
      status: "Good",
      statusColor: "bg-success",
      change: "+5%",
      bgColor: "bg-accent/10",
      iconColor: "text-accent",
    },
    {
      icon: Cloud,
      title: "CO2 Level",
      value: "412 ppm",
      status: "Normal",
      statusColor: "bg-muted",
      change: "+3 ppm",
      bgColor: "bg-muted",
      iconColor: "text-muted-foreground",
    },
    {
      icon: CloudRain,
      title: "Rain Prediction",
      value: "45%",
      status: "Likely",
      statusColor: "bg-accent",
      change: "Next 24h",
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      icon: Sprout,
      title: "Soil Moisture",
      value: "72%",
      status: "Ideal",
      statusColor: "bg-success",
      change: "+8%",
      bgColor: "bg-success/10",
      iconColor: "text-success",
    },
    {
      icon: Sun,
      title: "Light Intensity",
      value: "850 lux",
      status: "High",
      statusColor: "bg-warning",
      change: "+120 lux",
      bgColor: "bg-warning/10",
      iconColor: "text-warning",
    },
    {
      icon: Wind,
      title: "Wind Speed",
      value: "12 km/h",
      status: "Moderate",
      statusColor: "bg-muted",
      change: "+3 km/h",
      bgColor: "bg-secondary/10",
      iconColor: "text-secondary-foreground",
    },
    {
      icon: Gauge,
      title: "Air Pressure",
      value: "1013 hPa",
      status: "Normal",
      statusColor: "bg-muted",
      change: "+2 hPa",
      bgColor: "bg-muted",
      iconColor: "text-muted-foreground",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Farm Environmental Monitor</h2>
            <p className="text-muted-foreground">
              Real-time monitoring of your farm's environmental conditions
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-2 text-sm">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
            </span>
            Live Data
          </Badge>
        </div>

        {/* Environmental Data Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {environmentalData.map((data, index) => {
            const Icon = data.icon;
            return (
              <Card key={index} className="border-muted hover:shadow-lg transition-all hover:scale-105">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`${data.bgColor} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${data.iconColor}`} />
                    </div>
                    <Badge className={data.statusColor}>{data.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{data.title}</CardTitle>
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-foreground">{data.value}</span>
                    <span className="text-sm text-muted-foreground">{data.change}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* AI Analysis Section */}
        <div className="pt-8 border-t">
          <h3 className="text-2xl font-bold text-foreground mb-4">AI-Powered Analysis</h3>
          <p className="text-muted-foreground mb-6">
            Upload images for advanced disease detection, growth monitoring, and soil analysis
          </p>
          <AnalysisSelector />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
