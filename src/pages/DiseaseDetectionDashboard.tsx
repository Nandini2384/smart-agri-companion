import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bug, AlertTriangle, CheckCircle, Activity, TrendingDown } from "lucide-react";
import DiseaseAnalysis from "@/components/analysis/DiseaseAnalysis";

const DiseaseDetectionDashboard = () => {
  const healthMetrics = [
    {
      icon: CheckCircle,
      title: "Healthy Plants",
      value: "156",
      percentage: "78%",
      status: "Good",
      statusColor: "bg-success",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: Bug,
      title: "Infected Plants",
      value: "12",
      percentage: "6%",
      status: "Monitor",
      statusColor: "bg-warning",
      color: "text-destructive",
      bgColor: "bg-destructive/10",
    },
    {
      icon: AlertTriangle,
      title: "High Risk",
      value: "8",
      percentage: "4%",
      status: "Action Required",
      statusColor: "bg-destructive",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: Activity,
      title: "Under Treatment",
      value: "24",
      percentage: "12%",
      status: "In Progress",
      statusColor: "bg-accent",
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
  ];

  const recentDetections = [
    {
      disease: "Early Blight",
      severity: "Moderate",
      plants: 5,
      date: "2 hours ago",
      severityColor: "text-warning",
    },
    {
      disease: "Powdery Mildew",
      severity: "Low",
      plants: 3,
      date: "5 hours ago",
      severityColor: "text-accent",
    },
    {
      disease: "Leaf Spot",
      severity: "High",
      plants: 4,
      date: "1 day ago",
      severityColor: "text-destructive",
    },
  ];

  const recommendations = [
    {
      title: "Apply Fungicide",
      description: "Treat early blight affected plants with copper-based fungicide",
      priority: "High",
      priorityColor: "bg-destructive",
    },
    {
      title: "Improve Ventilation",
      description: "Increase air circulation to prevent powdery mildew spread",
      priority: "Medium",
      priorityColor: "bg-warning",
    },
    {
      title: "Remove Infected Leaves",
      description: "Prune and dispose of heavily infected foliage",
      priority: "High",
      priorityColor: "bg-destructive",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">Disease Detection Dashboard</h2>
            <p className="text-muted-foreground">
              Monitor plant health and detect diseases early
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-2">
            <TrendingDown className="h-4 w-4 mr-2 text-success" />
            -15% Infection Rate
          </Badge>
        </div>

        {/* Health Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {healthMetrics.map((metric, index) => {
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
                <CardContent className="space-y-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{metric.title}</CardTitle>
                  <div className="flex items-baseline justify-between">
                    <span className="text-3xl font-bold text-foreground">{metric.value}</span>
                    <span className="text-sm text-muted-foreground">{metric.percentage}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Recent Detections and Recommendations */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Detections */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bug className="h-5 w-5 text-destructive" />
                Recent Detections
              </CardTitle>
              <CardDescription>Latest disease identifications from AI analysis</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentDetections.map((detection, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h4 className="font-medium text-foreground">{detection.disease}</h4>
                      <p className="text-sm text-muted-foreground">{detection.plants} plants affected • {detection.date}</p>
                    </div>
                    <Badge className={detection.severityColor}>{detection.severity}</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Treatment Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-warning" />
                Treatment Recommendations
              </CardTitle>
              <CardDescription>Suggested actions to manage detected diseases</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendations.map((rec, index) => (
                  <div key={index} className="flex gap-3 p-4 border rounded-lg">
                    <Badge className={rec.priorityColor}>{rec.priority}</Badge>
                    <div>
                      <h4 className="font-medium text-foreground mb-1">{rec.title}</h4>
                      <p className="text-sm text-muted-foreground">{rec.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Disease Analysis Component */}
        <div className="pt-4">
          <h3 className="text-xl font-bold text-foreground mb-4">AI Disease Detection</h3>
          <DiseaseAnalysis />
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DiseaseDetectionDashboard;
