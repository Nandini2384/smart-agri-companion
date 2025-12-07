import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, CheckCircle2, Droplet, Leaf } from "lucide-react";

interface DiseaseResultProps {
  result: {
    disease_label: string;
    confidence: number;
    severity: string;
    recommendations: {
      plant_type?: string;
      description?: string;
      pesticides?: Array<{ name: string; dosage: string; application: string }>;
      cultural_practices?: string[];
    };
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

  const getPlantTypeLabel = (plantType?: string) => {
    switch (plantType) {
      case 'paddy':
        return 'Paddy (Rice)';
      case 'banana':
        return 'Banana';
      default:
        return 'Unknown Plant';
    }
  };

  const recommendations = result.recommendations;

  return (
    <div className="space-y-6">
      <Card className="border-destructive/20 bg-destructive/5">
        <CardHeader>
          <div className="flex items-center justify-between flex-wrap gap-2">
            <CardTitle className="text-2xl flex items-center gap-2">
              <AlertTriangle className="w-6 h-6 text-destructive" />
              {result.disease_label}
            </CardTitle>
            <div className="flex gap-2">
              {recommendations?.plant_type && (
                <Badge variant="outline" className="flex items-center gap-1">
                  <Leaf className="w-3 h-3" />
                  {getPlantTypeLabel(recommendations.plant_type)}
                </Badge>
              )}
              <Badge className={getSeverityColor(result.severity)}>
                {result.severity?.toUpperCase() || 'UNKNOWN'}
              </Badge>
            </div>
          </div>
          <CardDescription>
            Confidence: {result.confidence?.toFixed(1) || 0}%
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-destructive rounded-full transition-all duration-500"
              style={{ width: `${result.confidence || 0}%` }}
            />
          </div>
          {recommendations?.description && (
            <p className="text-sm text-muted-foreground">
              {recommendations.description}
            </p>
          )}
        </CardContent>
      </Card>

      {recommendations?.pesticides && recommendations.pesticides.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Droplet className="w-5 h-5 text-primary" />
              Recommended Pesticides
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recommendations.pesticides.map((pesticide, index) => (
                <div key={index} className="p-4 border border-muted rounded-lg">
                  <h4 className="font-semibold text-foreground">{pesticide.name}</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Dosage:</span> {pesticide.dosage}
                  </p>
                  <p className="text-sm text-muted-foreground mt-1">
                    <span className="font-medium">Application:</span> {pesticide.application}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {recommendations?.cultural_practices && recommendations.cultural_practices.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-success" />
              Cultural Practices
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {recommendations.cultural_practices.map((practice, index) => (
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
