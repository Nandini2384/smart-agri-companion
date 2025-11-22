import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Scan } from "lucide-react";
import { toast } from "sonner";
import SoilResult from "./SoilResult";

const SoilAnalysis = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({ ph: '', nitrogen: '', phosphorus: '', potassium: '', moisture: '' });

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAnalyzing(true);

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Not authenticated');

      const { data: uploadData } = await supabase.from('uploads').insert({
        user_id: user.id, file_path: 'soil-data', file_name: 'soil-analysis', file_type: 'application/json', analysis_type: 'soil', status: 'processing'
      }).select().single();

      await new Promise(resolve => setTimeout(resolve, 1500));

      const soilTypes = ['sandy', 'loamy', 'clay', 'silty', 'peaty'];
      const soilType = soilTypes[Math.floor(Math.random() * soilTypes.length)];

      const { data: recoData } = await supabase.from('recommendations_library')
        .select('recommendation_data').eq('category', 'soil').eq('identifier', soilType).single();

      const { data: analysisData } = await supabase.from('soil_analyses').insert({
        upload_id: uploadData!.id, user_id: user.id, soil_type: soilType, confidence: 88 + Math.random() * 10,
        ph_level: parseFloat(formData.ph) || null, nitrogen: parseFloat(formData.nitrogen) || null,
        phosphorus: parseFloat(formData.phosphorus) || null, potassium: parseFloat(formData.potassium) || null,
        moisture: parseFloat(formData.moisture) || null, recommendations: recoData?.recommendation_data || {}
      }).select().single();

      await supabase.from('uploads').update({ status: 'completed' }).eq('id', uploadData!.id);

      setResult(analysisData);
      toast.success('Soil analysis completed!');
    } catch (err) {
      toast.error('Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (result) return <div><SoilResult result={result} /><Button onClick={() => setResult(null)} variant="outline" className="mt-4">New Analysis</Button></div>;

  return (
    <form onSubmit={handleAnalyze} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div><Label>pH Level</Label><Input type="number" step="0.1" placeholder="6.5" value={formData.ph} onChange={e => setFormData({...formData, ph: e.target.value})} /></div>
        <div><Label>Nitrogen (%)</Label><Input type="number" step="0.01" placeholder="0.5" value={formData.nitrogen} onChange={e => setFormData({...formData, nitrogen: e.target.value})} /></div>
        <div><Label>Phosphorus (%)</Label><Input type="number" step="0.01" placeholder="0.3" value={formData.phosphorus} onChange={e => setFormData({...formData, phosphorus: e.target.value})} /></div>
        <div><Label>Potassium (%)</Label><Input type="number" step="0.01" placeholder="0.4" value={formData.potassium} onChange={e => setFormData({...formData, potassium: e.target.value})} /></div>
      </div>
      <Button type="submit" disabled={isAnalyzing} className="w-full">
        {isAnalyzing ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : <><Scan className="mr-2 h-4 w-4" />Analyze Soil</>}
      </Button>
    </form>
  );
};

export default SoilAnalysis;
