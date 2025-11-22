import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const Admin = () => (
  <DashboardLayout>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5" />
          Admin Dashboard
        </CardTitle>
      </CardHeader>
      <CardContent><p className="text-muted-foreground">Admin controls and analytics</p></CardContent>
    </Card>
  </DashboardLayout>
);

export default Admin;
