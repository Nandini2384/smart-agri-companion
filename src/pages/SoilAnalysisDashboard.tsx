import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Mountain, Droplets, Beaker, TrendingUp, TestTube } from "lucide-react";
import SoilAnalysis from "@/components/analysis/SoilAnalysis";

const SoilAnalysisDashboard = () => {
  const soilMetrics = [
    {
      icon: Beaker,
      title: "pH Level",
      value: "6.5",
      status: "Optimal",
      statusColor: "bg-success",
      range: "6.0 - 7.0",
      progress: 75,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      icon: Droplets,
      title: "Moisture",
      value: "68%",
      status: "Good",
      statusColor: "bg-success",
      range: "60 - 80%",
      progress: 68,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      icon: TestTube,
      title: "Nitrogen (N)",
      value: "45 ppm",
      status: "Low",
      statusColor: "bg-warning",
      range: "50 - 100 ppm",
      progress: 45,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: TestTube,
      title: "Phosphorus (P)",
      value: "28 ppm",
      status: "Optimal",
      statusColor: "bg-success",
      range: "25 - 50 ppm",
      progress: 56,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  const nutrientLevels = [
    { nutrient: "Nitrogen (N)", value: 45, optimal: 75, unit: "ppm", status: "low" },
    { nutrient: "Phosphorus (P)", value: 28, optimal: 37.5, unit: "ppm", status: "optimal" },
    { nutrient: "Potassium (K)", value: 180, optimal: 175, unit: "ppm", status: "optimal" },
    { nutrient: "Calcium (Ca)", value: 1200, optimal: 1000, unit: "ppm", status: "high" },
    { nutrient: "Magnesium (Mg)", value: 120, optimal: 150, unit: "ppm", status: "low" },
  ];

  const recommendations = [
    {
      title: "Add Nitrogen Fertilizer",
      description: "Apply urea or ammonium sulfate to increase nitrogen levels",
      priority: "High",
      priorityColor: "bg-destructive",
      icon: TrendingUp,
    },
    {
      title: "Maintain pH Balance",
      description: "Current pH is optimal for most crops, continue monitoring",
      priority: "Low",
      priorityColor: "bg-success",
      icon: Beaker,
    },
    {
      title: "Improve Drainage",
      description: "Consider adding organic matter to enhance soil structure",
      priority: "Medium",
      priorityColor: "bg-warning",
      icon: Droplets,
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Soil Type Analysis Dashboard</h2>
            <p className="text-muted-foreground">
              Monitor soil health and optimize nutrient levels
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-2">
            <Mountain className="h-4 w-4 mr-2" />
            Loamy Soil
          </Badge>
        </div>

        {/* Soil Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {soilMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="border-muted">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`${metric.bgColor} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${metric.color}`} />
                    </div>
                    <Badge className={metric.statusColor}>{metric.status}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-2xl font-bold text-foreground">{metric.value}</span>
                      <span className="text-xs text-muted-foreground">{metric.range}</span>
                    </div>
                    <Progress value={metric.progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Nutrient Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TestTube className="h-5 w-5 text-primary" />
              Nutrient Analysis
            </CardTitle>
            <CardDescription>Detailed breakdown of soil nutrient levels</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {nutrientLevels.map((nutrient, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">{nutrient.nutrient}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-muted-foreground">
                        {nutrient.value} / {nutrient.optimal} {nutrient.unit}
                      </span>
                      <Badge className={
                        nutrient.status === "optimal" ? "bg-success" : 
                        nutrient.status === "low" ? "bg-warning" : "bg-accent"
                      }>
                        {nutrient.status}
                      </Badge>
                    </div>
                  </div>
                  <Progress value={(nutrient.value / nutrient.optimal) * 100} className="h-3" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recommendations */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mountain className="h-5 w-5 text-warning" />
              Soil Improvement Recommendations
            </CardTitle>
            <CardDescription>Actions to optimize soil health</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations.map((rec, index) => {
                const Icon = rec.icon;
                return (
                  <div key={index} className="flex gap-3 p-4 border rounded-lg">
                    <div className={`${rec.priorityColor} w-10 h-10 rounded-lg flex items-center justify-center shrink-0`}>
                      <Icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-foreground">{rec.title}</h4>
                        <Badge className={rec.priorityColor}>{rec.priority}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{rec.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Soil Analysis Component */}
        <div className="pt-4">
          <h3 className="text-xl font-bold text-foreground mb-4">AI Soil Analysis</h3>
          <SoilAnalysis />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SoilAnalysisDashboard;
