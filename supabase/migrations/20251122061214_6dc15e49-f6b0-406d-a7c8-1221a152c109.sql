-- Create app roles enum
CREATE TYPE public.app_role AS ENUM ('admin', 'farmer');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  farm_size TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create user_roles table (security best practice)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(user_id, role)
);

-- Create uploads table
CREATE TABLE public.uploads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('disease', 'growth', 'soil')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create disease_analyses table
CREATE TABLE public.disease_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id UUID REFERENCES public.uploads(id) ON DELETE CASCADE NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  disease_label TEXT NOT NULL,
  confidence DECIMAL(5,2) NOT NULL,
  severity TEXT CHECK (severity IN ('mild', 'moderate', 'severe')),
  recommendations JSONB,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create growth_analyses table
CREATE TABLE public.growth_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id UUID REFERENCES public.uploads(id) ON DELETE CASCADE NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  growth_stage TEXT NOT NULL CHECK (growth_stage IN ('seedling', 'vegetative', 'flowering', 'maturity')),
  confidence DECIMAL(5,2) NOT NULL,
  expected_next_stage_weeks INTEGER,
  recommendations JSONB,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create soil_analyses table
CREATE TABLE public.soil_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  upload_id UUID REFERENCES public.uploads(id) ON DELETE CASCADE NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  soil_type TEXT NOT NULL,
  confidence DECIMAL(5,2) NOT NULL,
  ph_level DECIMAL(3,1),
  nitrogen DECIMAL(5,2),
  phosphorus DECIMAL(5,2),
  potassium DECIMAL(5,2),
  moisture DECIMAL(5,2),
  recommendations JSONB,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- Create recommendations library table (for admin to manage)
CREATE TABLE public.recommendations_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL CHECK (category IN ('disease', 'growth', 'soil')),
  identifier TEXT NOT NULL,
  recommendation_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE(category, identifier)
);

-- Create storage bucket for images
INSERT INTO storage.buckets (id, name, public) 
VALUES ('plant-images', 'plant-images', true);

-- Create security definer function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disease_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.soil_analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations_library ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User roles policies
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Uploads policies
CREATE POLICY "Users can view their own uploads"
  ON public.uploads FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create uploads"
  ON public.uploads FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all uploads"
  ON public.uploads FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Disease analyses policies
CREATE POLICY "Users can view their own disease analyses"
  ON public.disease_analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create disease analyses"
  ON public.disease_analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all disease analyses"
  ON public.disease_analyses FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Growth analyses policies
CREATE POLICY "Users can view their own growth analyses"
  ON public.growth_analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create growth analyses"
  ON public.growth_analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all growth analyses"
  ON public.growth_analyses FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Soil analyses policies
CREATE POLICY "Users can view their own soil analyses"
  ON public.soil_analyses FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create soil analyses"
  ON public.soil_analyses FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can view all soil analyses"
  ON public.soil_analyses FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- Recommendations library policies
CREATE POLICY "Everyone can view recommendations"
  ON public.recommendations_library FOR SELECT
  USING (true);

CREATE POLICY "Admins can manage recommendations"
  ON public.recommendations_library FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- Storage policies for plant-images bucket
CREATE POLICY "Users can upload their own images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'plant-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can view their own images"
  ON storage.objects FOR SELECT
  USING (
    bucket_id = 'plant-images' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Public access to images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'plant-images');

-- Trigger for updating updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_recommendations_library_updated_at
  BEFORE UPDATE ON public.recommendations_library
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert seed data for recommendations
INSERT INTO public.recommendations_library (category, identifier, recommendation_data) VALUES
('disease', 'early_blight', '{"disease": "Early Blight", "pesticides": [{"name": "Chlorothalonil", "dose": "2.5 ml/L", "note": "Apply every 7-10 days"}, {"name": "Mancozeb", "dose": "2.0 g/L", "note": "Foliar spray in morning"}, {"name": "Copper Oxychloride", "dose": "3.0 g/L", "note": "Preventive spray"}], "cultural_practices": ["Remove infected leaves", "Improve air circulation", "Avoid overhead watering"]}'),
('disease', 'late_blight', '{"disease": "Late Blight", "pesticides": [{"name": "Metalaxyl + Mancozeb", "dose": "2.5 g/L", "note": "Apply immediately upon detection"}, {"name": "Dimethomorph", "dose": "1.0 ml/L", "note": "Spray at 7-day intervals"}, {"name": "Cymoxanil + Mancozeb", "dose": "2.0 g/L", "note": "Protective application"}], "cultural_practices": ["Destroy infected plants", "Avoid moisture on leaves", "Use resistant varieties"]}'),
('disease', 'leaf_curl', '{"disease": "Leaf Curl", "pesticides": [{"name": "Imidacloprid", "dose": "0.5 ml/L", "note": "Control whiteflies/aphids"}, {"name": "Acetamiprid", "dose": "0.3 g/L", "note": "Systemic action"}, {"name": "Neem Oil", "dose": "5.0 ml/L", "note": "Organic option"}], "cultural_practices": ["Remove infected leaves", "Control vector insects", "Use reflective mulches"]}'),
('growth', 'seedling', '{"stage": "Seedling", "fertilizers": [{"name": "Starter NPK 20-20-20", "NPK_ratio": "20-20-20", "application_rate": "5g per plant", "note": "Balanced nutrition for root development"}, {"name": "Phosphorus Booster", "NPK_ratio": "10-52-10", "application_rate": "3g per plant", "note": "Enhances root growth"}], "care_tips": ["Maintain consistent moisture", "Protect from extreme temperatures", "Provide 12-16 hours light"], "expected_next_stage_weeks": 2}'),
('growth', 'vegetative', '{"stage": "Vegetative", "fertilizers": [{"name": "High Nitrogen NPK 30-10-10", "NPK_ratio": "30-10-10", "application_rate": "10g per plant", "note": "Promotes leaf and stem growth"}, {"name": "Calcium Nitrate", "NPK_ratio": "15-0-0", "application_rate": "5g per plant", "note": "Prevents blossom end rot"}], "care_tips": ["Increase watering frequency", "Prune for better air circulation", "Monitor for pests"], "expected_next_stage_weeks": 4}'),
('growth', 'flowering', '{"stage": "Flowering", "fertilizers": [{"name": "Bloom Booster NPK 10-30-20", "NPK_ratio": "10-30-20", "application_rate": "8g per plant", "note": "Enhances flower development"}, {"name": "Potassium Sulfate", "NPK_ratio": "0-0-50", "application_rate": "4g per plant", "note": "Improves fruit quality"}], "care_tips": ["Maintain consistent watering", "Support heavy branches", "Avoid nitrogen excess"], "expected_next_stage_weeks": 3}'),
('growth', 'maturity', '{"stage": "Maturity", "fertilizers": [{"name": "Finishing Formula NPK 5-15-35", "NPK_ratio": "5-15-35", "application_rate": "6g per plant", "note": "Enhances fruit ripening"}, {"name": "Organic Compost Tea", "NPK_ratio": "Variable", "application_rate": "200ml per plant", "note": "Improves flavor and quality"}], "care_tips": ["Reduce watering before harvest", "Monitor for harvest readiness", "Prevent over-ripening"], "expected_next_stage_weeks": 0}'),
('soil', 'sandy', '{"soil_type": "Sandy", "recommended_crops": ["Carrots", "Radishes", "Potatoes", "Peanuts", "Watermelon"], "irrigation": {"frequency": "Daily or every 2 days", "method": "Drip irrigation recommended", "notes": "Sandy soil drains quickly, needs frequent watering"}, "amendments": ["Add organic matter (compost)", "Use mulch to retain moisture", "Consider slow-release fertilizers"], "characteristics": {"drainage": "Excellent", "water_retention": "Poor", "aeration": "Excellent"}}'),
('soil', 'loamy', '{"soil_type": "Loamy", "recommended_crops": ["Tomatoes", "Peppers", "Lettuce", "Cabbage", "Beans", "Most vegetables"], "irrigation": {"frequency": "Every 2-3 days", "method": "Drip or sprinkler", "notes": "Best soil type, retains moisture well"}, "amendments": ["Maintain with compost annually", "Minimal amendments needed"], "characteristics": {"drainage": "Good", "water_retention": "Excellent", "aeration": "Good"}}'),
('soil', 'clay', '{"soil_type": "Clay", "recommended_crops": ["Rice", "Broccoli", "Cabbage", "Brussels sprouts"], "irrigation": {"frequency": "Every 3-4 days", "method": "Furrow irrigation", "notes": "Retains water, avoid overwatering"}, "amendments": ["Add sand and organic matter", "Use gypsum to improve structure", "Raise beds for better drainage"], "characteristics": {"drainage": "Poor", "water_retention": "Excellent", "aeration": "Poor"}}'),
('soil', 'silty', '{"soil_type": "Silty", "recommended_crops": ["Lettuce", "Spinach", "Peas", "Celery"], "irrigation": {"frequency": "Every 2-3 days", "method": "Drip irrigation", "notes": "Good water retention"}, "amendments": ["Add compost for structure", "Use mulch to prevent erosion"], "characteristics": {"drainage": "Moderate", "water_retention": "Good", "aeration": "Moderate"}}'),
('soil', 'peaty', '{"soil_type": "Peaty", "recommended_crops": ["Blueberries", "Cranberries", "Acid-loving plants"], "irrigation": {"frequency": "Every 1-2 days", "method": "Overhead or drip", "notes": "Retains moisture well but acidic"}, "amendments": ["Add lime if too acidic", "Mix with sand for drainage", "Add nutrients regularly"], "characteristics": {"drainage": "Moderate", "water_retention": "Excellent", "aeration": "Good"}}')