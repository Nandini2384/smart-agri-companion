import DashboardLayout from "@/components/DashboardLayout";
import AnalysisSelector from "@/components/AnalysisSelector";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, Bug, Mountain } from "lucide-react";

const Dashboard = () => {
  const features = [
    {
      icon: Bug,
      title: "Disease Detection",
      description: "Upload leaf images to detect diseases and get pesticide recommendations",
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      icon: Sprout,
      title: "Growth Monitoring",
      description: "Track plant growth stages and receive fertilizer suggestions",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: Mountain,
      title: "Soil Classification",
      description: "Analyze soil properties and get crop and irrigation recommendations",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome Section */}
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-2">Welcome to Your Farm Dashboard</h2>
          <p className="text-muted-foreground">
            Select an analysis type below to start monitoring your crops with AI
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card key={index} className="border-muted hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className={`${feature.bgColor} w-12 h-12 rounded-lg flex items-center justify-center mb-3`}>
                    <Icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            );
          })}
        </div>

        {/* Analysis Component */}
        <AnalysisSelector />
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
