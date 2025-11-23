import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sprout, TrendingUp, Calendar, Droplets, Sun, Leaf } from "lucide-react";
import GrowthAnalysis from "@/components/analysis/GrowthAnalysis";

const PlantGrowthDashboard = () => {
  const [selectedPlant] = useState("Tomato Plant A");

  const growthMetrics = [
    {
      icon: TrendingUp,
      title: "Growth Rate",
      value: "12.5 cm/week",
      status: "Excellent",
      statusColor: "bg-success",
      progress: 85,
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: Calendar,
      title: "Days to Harvest",
      value: "23 days",
      status: "On Track",
      statusColor: "bg-accent",
      progress: 65,
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      icon: Droplets,
      title: "Water Needs",
      value: "High",
      status: "Action Needed",
      statusColor: "bg-destructive",
      progress: 90,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      icon: Sun,
      title: "Light Exposure",
      value: "8.5 hrs/day",
      status: "Optimal",
      statusColor: "bg-success",
      progress: 95,
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  const growthStages = [
    { stage: "Germination", completed: true, date: "Dec 1" },
    { stage: "Seedling", completed: true, date: "Dec 8" },
    { stage: "Vegetative", completed: true, date: "Dec 20" },
    { stage: "Flowering", completed: false, date: "Expected: Jan 5" },
    { stage: "Fruiting", completed: false, date: "Expected: Jan 20" },
    { stage: "Harvest", completed: false, date: "Expected: Feb 5" },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Plant Growth Monitoring</h2>
            <p className="text-muted-foreground">
              Track growth stages and optimize plant health
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-2">
            <Leaf className="h-4 w-4 mr-2" />
            {selectedPlant}
          </Badge>
        </div>

        {/* Growth Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {growthMetrics.map((metric, index) => {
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
                    <span className="text-2xl font-bold text-foreground">{metric.value}</span>
                    <Progress value={metric.progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Growth Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sprout className="h-5 w-5 text-primary" />
              Growth Timeline
            </CardTitle>
            <CardDescription>Track your plant's development stages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {growthStages.map((stage, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    stage.completed ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                  }`}>
                    {stage.completed ? "✓" : index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className={`font-medium ${stage.completed ? "text-foreground" : "text-muted-foreground"}`}>
                        {stage.stage}
                      </h4>
                      <span className="text-sm text-muted-foreground">{stage.date}</span>
                    </div>
                    {index < growthStages.length - 1 && (
                      <div className={`w-0.5 h-8 ml-5 ${stage.completed ? "bg-success" : "bg-muted"}`} />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Growth Analysis Component */}
        <div className="pt-4">
          <h3 className="text-xl font-bold text-foreground mb-4">AI Growth Analysis</h3>
          <GrowthAnalysis />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default PlantGrowthDashboard;
