import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Thermometer, Droplets, Cloud, CloudRain, Sun, Wind, Gauge, Sprout, Bug, Mountain, TrendingUp, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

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
  ];

  // Module navigation cards
  const modules = [
    {
      icon: Sprout,
      title: "Plant Growth Monitoring",
      description: "Track plant growth stages and receive fertilizer recommendations",
      link: "/plant-growth",
      color: "text-success",
      bgColor: "bg-success/10",
      gradient: "from-success/20 to-success/5",
    },
    {
      icon: Bug,
      title: "Disease Detection",
      description: "Upload leaf images to detect diseases and get treatment recommendations",
      link: "/disease-detection",
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      gradient: "from-destructive/20 to-destructive/5",
    },
    {
      icon: Mountain,
      title: "Soil Type Analysis",
      description: "Analyze soil properties and get crop and irrigation recommendations",
      link: "/soil-analysis",
      color: "text-warning",
      bgColor: "bg-warning/10",
      gradient: "from-warning/20 to-warning/5",
    },
    {
      icon: TrendingUp,
      title: "Yield Prediction",
      description: "Predict crop yields and optimize harvest planning with AI analysis",
      link: "/yield-prediction",
      color: "text-accent",
      bgColor: "bg-accent/10",
      gradient: "from-accent/20 to-accent/5",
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

        {/* Module Navigation Section */}
        <div className="pt-8 border-t">
          <h3 className="text-2xl font-bold text-foreground mb-4">Analysis Modules</h3>
          <p className="text-muted-foreground mb-6">
            Select a module to access detailed monitoring and analysis tools
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {modules.map((module, index) => {
              const Icon = module.icon;
              return (
                <Link key={index} to={module.link}>
                  <Card className={`border-2 hover:border-primary/50 transition-all hover:shadow-xl cursor-pointer group bg-gradient-to-br ${module.gradient}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className={`${module.bgColor} w-14 h-14 rounded-lg flex items-center justify-center mb-4`}>
                          <Icon className={`w-7 h-7 ${module.color}`} />
                        </div>
                        <Button variant="ghost" size="icon" className="group-hover:translate-x-1 transition-transform">
                          <ArrowRight className="h-5 w-5" />
                        </Button>
                      </div>
                      <CardTitle className="text-xl">{module.title}</CardTitle>
                      <CardDescription className="text-base">{module.description}</CardDescription>
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
