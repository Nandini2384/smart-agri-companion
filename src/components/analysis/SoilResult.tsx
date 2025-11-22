import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mountain, Droplets } from "lucide-react";

const SoilResult = ({ result }: any) => (
  <div className="space-y-6">
    <Card className="border-warning/20 bg-warning/5">
      <CardHeader>
        <CardTitle className="text-2xl flex items-center gap-2">
          <Mountain className="w-6 h-6 text-warning" />
          {result.soil_type.charAt(0).toUpperCase() + result.soil_type.slice(1)} Soil
        </CardTitle>
        <p className="text-sm text-muted-foreground">Confidence: {result.confidence.toFixed(1)}%</p>
      </CardHeader>
    </Card>

    {result.recommendations?.recommended_crops && (
      <Card>
        <CardHeader><CardTitle>Recommended Crops</CardTitle></CardHeader>
        <CardContent><div className="flex flex-wrap gap-2">{result.recommendations.recommended_crops.map((crop: string, i: number) => <span key={i} className="px-3 py-1 bg-success/10 text-success rounded-full text-sm">{crop}</span>)}</div></CardContent>
      </Card>
    )}

    {result.recommendations?.irrigation && (
      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><Droplets className="w-5 h-5 text-primary" />Irrigation</CardTitle></CardHeader>
        <CardContent><p className="text-sm"><strong>Frequency:</strong> {result.recommendations.irrigation.frequency}</p><p className="text-sm mt-2"><strong>Method:</strong> {result.recommendations.irrigation.method}</p></CardContent>
      </Card>
    )}
  </div>
);

export default SoilResult;
