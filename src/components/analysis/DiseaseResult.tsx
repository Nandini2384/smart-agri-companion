import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Droplet } from "lucide-react";

interface DiseaseResultProps {
  result: {
    disease_label: string;
    confidence: number;
    severity: string;
    recommendations: any;
  };
}

const DiseaseResult = ({ result }: DiseaseResultProps) => {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'mild':
        return 'bg-success/10 text-success';
      case 'moderate':
        return 'bg-warning/10 text-warning';
      case 'severe':
        return 'bg-destructive/10 text-destructive';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const recommendations = result.recommendations;

  return (
    <div className="space-y-6">
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-destructive" />
              {result.disease_label}
            </CardTitle>
            <Badge className={getSeverityColor(result.severity)}>
              {result.severity.toUpperCase()}
            </Badge>
          </div>
          <CardDescription>
            Confidence: {result.confidence.toFixed(1)}%
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-destructive rounded-full"
              style={{ width: `${result.confidence}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {recommendations?.pesticides && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplet className="w-5 h-5 text-primary" />
              Recommended Pesticides
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations.pesticides.map((pesticide: any, index: number) => (
                <div key={index} className="p-4 border border-muted rounded-lg">
                  <h4 className="font-semibold text-foreground">{pesticide.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Dosage:</span> {pesticide.dose}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Application:</span> {pesticide.note}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {recommendations?.cultural_practices && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Cultural Practices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.cultural_practices.map((practice: string, index: number) => (
                <li key={index} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{practice}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DiseaseResult;
