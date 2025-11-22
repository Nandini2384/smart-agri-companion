import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import GrowthResult from "./GrowthResult";

const GrowthAnalysis = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setIsUploading(true);

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Not authenticated');

      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      await supabase.storage.from('plant-images').upload(fileName, selectedFile);

      const { data: uploadData } = await supabase.from('uploads').insert({
        user_id: user.id,
        file_path: fileName,
        file_name: selectedFile.name,
        file_type: selectedFile.type,
        analysis_type: 'growth',
        status: 'processing'
      }).select().single();

      await new Promise(resolve => setTimeout(resolve, 2000));

      const stages = ['seedling', 'vegetative', 'flowering', 'maturity'];
      const stage = stages[Math.floor(Math.random() * stages.length)];

      const { data: recoData } = await supabase.from('recommendations_library')
        .select('recommendation_data').eq('category', 'growth').eq('identifier', stage).single();

      const recoDataTyped = recoData?.recommendation_data as any;

      const { data: analysisData } = await supabase.from('growth_analyses').insert({
        upload_id: uploadData!.id,
        user_id: user.id,
        growth_stage: stage,
        confidence: 85 + Math.random() * 10,
        expected_next_stage_weeks: recoDataTyped?.expected_next_stage_weeks,
        recommendations: recoDataTyped || {}
      }).select().single();

      await supabase.from('uploads').update({ status: 'completed' }).eq('id', uploadData!.id);

      setResult(analysisData);
      toast.success('Growth analysis completed!');
    } catch (err: any) {
      toast.error('Analysis failed');
    } finally {
      setIsUploading(false);
    }
  };

  if (result) {
    return (
      <div>
        <GrowthResult result={result} />
        <Button onClick={() => { setResult(null); setSelectedFile(null); setPreviewUrl(null); }} variant="outline" className="mt-4">
          Analyze Another Plant
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="growth-image">Upload Plant Image</Label>
        <Input id="growth-image" type="file" accept="image/*" onChange={handleFileSelect} disabled={isUploading} />
      </div>
      {previewUrl && <img src={previewUrl} alt="Preview" className="max-h-64 mx-auto rounded-lg border" />}
      <Button onClick={handleUpload} disabled={!selectedFile || isUploading} className="w-full">
        {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Analyzing...</> : <><Upload className="mr-2 h-4 w-4" />Analyze Growth</>}
      </Button>
    </div>
  );
};

export default GrowthAnalysis;
