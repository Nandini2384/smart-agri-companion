import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { Power, Gauge, Zap, Clock, AlertCircle, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const MotorStatusDashboard = () => {
  const { toast } = useToast();
  
  const [motors, setMotors] = useState([
    {
      id: 1,
      name: "Irrigation Pump 1",
      status: "running",
      power: 750,
      voltage: 230,
      current: 3.2,
      temperature: 45,
      runningHours: 8.5,
      efficiency: 92,
    },
    {
      id: 2,
      name: "Irrigation Pump 2",
      status: "idle",
      power: 750,
      voltage: 228,
      current: 0,
      temperature: 28,
      runningHours: 4.2,
      efficiency: 90,
    },
    {
      id: 3,
      name: "Water Pump",
      status: "running",
      power: 500,
      voltage: 232,
      current: 2.1,
      temperature: 42,
      runningHours: 12.8,
      efficiency: 88,
    },
    {
      id: 4,
      name: "Drip System Motor",
      status: "maintenance",
      power: 350,
      voltage: 0,
      current: 0,
      temperature: 25,
      runningHours: 156.4,
      efficiency: 85,
    },
  ]);

  const handleToggleMotor = (motorId: number) => {
    setMotors(motors.map(motor => {
      if (motor.id === motorId && motor.status !== "maintenance") {
        const newStatus = motor.status === "running" ? "idle" : "running";
        toast({
          title: `Motor ${newStatus === "running" ? "Started" : "Stopped"}`,
          description: `${motor.name} is now ${newStatus}`,
        });
        return { ...motor, status: newStatus };
      }
      return motor;
    }));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "running": return "bg-success";
      case "idle": return "bg-muted";
      case "maintenance": return "bg-warning";
      default: return "bg-muted";
    }
  };

  const systemMetrics = [
    {
      icon: Power,
      title: "Total Power",
      value: "1.92 kW",
      status: "Active",
      color: "text-success",
      bgColor: "bg-success/10",
    },
    {
      icon: Zap,
      title: "Energy Usage",
      value: "24.5 kWh",
      status: "Today",
      color: "text-warning",
      bgColor: "bg-warning/10",
    },
    {
      icon: Activity,
      title: "Efficiency",
      value: "89%",
      status: "Optimal",
      color: "text-accent",
      bgColor: "bg-accent/10",
    },
    {
      icon: Clock,
      title: "Runtime",
      value: "8.5 hrs",
      status: "Today",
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
            <h2 className="text-3xl font-bold text-foreground mb-2">Motor Status Dashboard</h2>
            <p className="text-muted-foreground">
              Monitor and control irrigation motors and pump systems
            </p>
          </div>
          <Badge variant="outline" className="px-4 py-2">
            <span className="relative flex h-2 w-2 mr-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
            </span>
            {motors.filter(m => m.status === "running").length} Active
          </Badge>
        </div>

        {/* System Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {systemMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index} className="border-muted">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className={`${metric.bgColor} w-12 h-12 rounded-lg flex items-center justify-center`}>
                      <Icon className={`w-6 h-6 ${metric.color}`} />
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

        {/* Motor Controls */}
        <div className="grid gap-6">
          {motors.map((motor) => (
            <Card key={motor.id} className={`border-2 ${
              motor.status === "running" ? "border-success/50" : 
              motor.status === "maintenance" ? "border-warning/50" : "border-muted"
            }`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`${
                      motor.status === "running" ? "bg-success/10" : 
                      motor.status === "maintenance" ? "bg-warning/10" : "bg-muted"
                    } w-14 h-14 rounded-lg flex items-center justify-center`}>
                      <Power className={`w-7 h-7 ${
                        motor.status === "running" ? "text-success" : 
                        motor.status === "maintenance" ? "text-warning" : "text-muted-foreground"
                      }`} />
                    </div>
                    <div>
                      <CardTitle className="text-xl">{motor.name}</CardTitle>
                      <CardDescription>Motor ID: {motor.id} • {motor.power}W</CardDescription>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Badge className={getStatusColor(motor.status)}>
                      {motor.status.toUpperCase()}
                    </Badge>
                    {motor.status !== "maintenance" && (
                      <Switch
                        checked={motor.status === "running"}
                        onCheckedChange={() => handleToggleMotor(motor.id)}
                      />
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Zap className="h-4 w-4" />
                      Voltage
                    </div>
                    <div className="text-2xl font-bold">{motor.voltage}V</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Activity className="h-4 w-4" />
                      Current
                    </div>
                    <div className="text-2xl font-bold">{motor.current}A</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Gauge className="h-4 w-4" />
                      Temperature
                    </div>
                    <div className="text-2xl font-bold">{motor.temperature}°C</div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Runtime Today
                    </div>
                    <div className="text-2xl font-bold">{motor.runningHours}h</div>
                  </div>
                </div>
                <div className="mt-6 space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Efficiency</span>
                    <span className="font-medium">{motor.efficiency}%</span>
                  </div>
                  <Progress value={motor.efficiency} className="h-2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Alerts */}
        <Card className="border-warning">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-warning" />
              System Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-warning/10 rounded-lg">
                <AlertCircle className="h-5 w-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-foreground">Maintenance Required</h4>
                  <p className="text-sm text-muted-foreground">
                    Drip System Motor has been scheduled for maintenance
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-accent/10 rounded-lg">
                <Activity className="h-5 w-5 text-accent mt-0.5" />
                <div>
                  <h4 className="font-medium text-foreground">High Temperature Alert</h4>
                  <p className="text-sm text-muted-foreground">
                    Irrigation Pump 1 temperature reached 45°C - within safe limits
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default MotorStatusDashboard;
