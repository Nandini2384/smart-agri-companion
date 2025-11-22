import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { History as HistoryIcon } from "lucide-react";

const History = () => (
  <DashboardLayout>
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <HistoryIcon className="w-5 h-5" />
          Analysis History
        </CardTitle>
      </CardHeader>
      <CardContent><p className="text-muted-foreground">Your analysis history will appear here</p></CardContent>
    </Card>
  </DashboardLayout>
);

export default History;
