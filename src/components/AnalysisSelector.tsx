import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bug, Sprout, Mountain } from "lucide-react";
import DiseaseAnalysis from "./analysis/DiseaseAnalysis";
import GrowthAnalysis from "./analysis/GrowthAnalysis";
import SoilAnalysis from "./analysis/SoilAnalysis";

const AnalysisSelector = () => {
  return (
    <Card className="border-muted">
      <CardHeader>
        <CardTitle className="text-2xl">Start New Analysis</CardTitle>
        <CardDescription>
          Choose the type of analysis you want to perform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="disease" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="disease" className="gap-2">
              <Bug className="w-4 h-4" />
              Disease
            </TabsTrigger>
            <TabsTrigger value="growth" className="gap-2">
              <Sprout className="w-4 h-4" />
              Growth
            </TabsTrigger>
            <TabsTrigger value="soil" className="gap-2">
              <Mountain className="w-4 h-4" />
              Soil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="disease">
            <DiseaseAnalysis />
          </TabsContent>

          <TabsContent value="growth">
            <GrowthAnalysis />
          </TabsContent>

          <TabsContent value="soil">
            <SoilAnalysis />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default AnalysisSelector;
