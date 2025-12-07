import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Upload, Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import DiseaseResult from "./DiseaseResult";

const DiseaseAnalysis = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);
    }
  };

  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  const analyzeWithAI = async (imageBase64: string): Promise<any> => {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-disease`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
        },
        body: JSON.stringify({ imageBase64 }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Analysis failed with status ${response.status}`);
    }

    return response.json();
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);

    try {
      const user = (await supabase.auth.getUser()).data.user;
      if (!user) throw new Error('Not authenticated');

      // Upload to storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('plant-images')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      // Create upload record
      const { data: uploadData, error: uploadRecordError } = await supabase
        .from('uploads')
        .insert({
          user_id: user.id,
          file_path: fileName,
          file_name: selectedFile.name,
          file_type: selectedFile.type,
          analysis_type: 'disease',
          status: 'processing'
        })
        .select()
        .single();

      if (uploadRecordError) throw uploadRecordError;

      // Convert image to base64 and analyze with AI
      const imageBase64 = await convertToBase64(selectedFile);
      const analysisResult = await analyzeWithAI(imageBase64);

      if (!analysisResult.disease_detected) {
        setError('No disease detected in the image. Please ensure you upload a clear image of a paddy or banana plant leaf.');
        await supabase.from('uploads').update({ status: 'no_disease_detected' }).eq('id', uploadData.id);
        return;
      }

      // Save analysis result
      const { data: analysisData, error: analysisError } = await supabase
        .from('disease_analyses')
        .insert({
          upload_id: uploadData.id,
          user_id: user.id,
          disease_label: analysisResult.disease_label,
          confidence: analysisResult.confidence,
          severity: analysisResult.severity,
          recommendations: {
            plant_type: analysisResult.plant_type,
            description: analysisResult.description,
            pesticides: analysisResult.recommended_pesticides,
            cultural_practices: analysisResult.cultural_practices
          }
        })
        .select()
        .single();

      if (analysisError) throw analysisError;

      // Update upload status
      await supabase
        .from('uploads')
        .update({ status: 'completed' })
        .eq('id', uploadData.id);

      setResult(analysisData);
      toast.success('Analysis completed successfully!');
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to analyze image');
      toast.error('Analysis failed');
    } finally {
      setIsUploading(false);
    }
  };

  if (result) {
    return (
      <div>
        <DiseaseResult result={result} />
        <Button
          onClick={() => {
            setResult(null);
            setSelectedFile(null);
            setPreviewUrl(null);
          }}
          variant="outline"
          className="mt-4"
        >
          Analyze Another Image
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        <div>
          <Label htmlFor="disease-image">Upload Leaf Image</Label>
          <p className="text-sm text-muted-foreground mb-2">
            Upload a clear photo of the affected plant leaf
          </p>
          <Input
            id="disease-image"
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={isUploading}
          />
        </div>

        {previewUrl && (
          <div className="border border-muted rounded-lg p-4">
            <img
              src={previewUrl}
              alt="Preview"
              className="max-h-64 mx-auto rounded-lg"
            />
          </div>
        )}

        <Button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="w-full"
        >
          {isUploading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Upload className="mr-2 h-4 w-4" />
              Analyze Disease
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default DiseaseAnalysis;
