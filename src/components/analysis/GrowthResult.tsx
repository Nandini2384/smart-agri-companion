import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Sprout, Clock } from "lucide-react";

const GrowthResult = ({ result }: any) => (
  <div className="space-y-6">
    <Card className="border-success/20 bg-success/5">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center gap-2">
          <Sprout className="w-6 h-6 text-success" />
          {result.growth_stage.charAt(0).toUpperCase() + result.growth_stage.slice(1)} Stage
        </CardTitle>
        <p className="text-sm text-muted-foreground">Confidence: {result.confidence.toFixed(1)}%</p>
      </CardHeader>
    </Card>

    {result.recommendations?.fertilizers && (
      <Card>
        <CardHeader>
          <CardTitle>Recommended Fertilizers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {result.recommendations.fertilizers.map((fert: any, i: number) => (
            <div key={i} className="p-4 border rounded-lg">
              <h4 className="font-semibold">{fert.name}</h4>
              <p className="text-sm text-muted-foreground mt-1">NPK: {fert.NPK_ratio} • {fert.application_rate}</p>
              <p className="text-sm text-muted-foreground">{fert.note}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    )}
  </div>
);

export default GrowthResult;
