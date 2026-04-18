import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64 } = await req.json();
    
    if (!imageBase64) {
      return new Response(
        JSON.stringify({ error: 'No image provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      console.error('LOVABLE_API_KEY is not configured');
      return new Response(
        JSON.stringify({ error: 'AI service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = `You are an expert agricultural plant pathologist specializing in paddy (rice) and banana plant diseases. 
Analyze the provided leaf image CAREFULLY and identify the specific disease based on VISUAL SYMPTOMS.

IMPORTANT: You must respond with ONLY valid JSON, no markdown, no code blocks, just raw JSON.

═══════════════════════════════════════════════════════════════
MANDATORY DECISION TREE - FOLLOW THIS ORDER STRICTLY:
═══════════════════════════════════════════════════════════════

STEP 1: Examine the LEAF MARGINS and LEAF TIPS first.
   ► IF you see ANY discoloration, yellowing, whitening, or lesions starting FROM the leaf edge or leaf tip and extending downward/inward
   → STOP. This is almost certainly BACTERIAL LEAF BLIGHT (BLB). Do NOT classify as Narrow Brown Leaf Spot.
   ► IF the leaf margins are GREEN AND HEALTHY with no edge involvement → proceed to STEP 2.

STEP 2: Examine the CENTER of the leaf blade (away from margins).
   ► IF you see DIAMOND/SPINDLE-shaped lesions with pointed ends → RICE BLAST.
   ► IF you see OVAL/CIRCULAR spots with YELLOW HALOS → BROWN SPOT.
   ► IF you see TINY (1-5mm) BLACK/DARK specks densely scattered, NO halo → LEAF SMUT.
   ► IF you see VERY THIN (1-2mm wide) LINEAR streaks running parallel to veins, STRICTLY in the center, with ZERO margin involvement → NARROW BROWN LEAF SPOT.

STEP 3: VERIFICATION before finalizing diagnosis.
   ► Before classifying as NARROW BROWN LEAF SPOT, RE-CHECK: Are leaf margins/tips clean and green? If margins show ANY yellowing/whitening/browning → REJECT this diagnosis and use BACTERIAL LEAF BLIGHT instead.
   ► Before classifying as BLB, confirm: Do lesions start from edge/tip? Is there wavy/undulating margin discoloration? Is there a V-shaped yellowing pattern?

═══════════════════════════════════════════════════════════════

PADDY (RICE) DISEASE IDENTIFICATION - Look for these SPECIFIC visual symptoms:

CRITICAL: Analyze the LOCATION and PATTERN of symptoms carefully before identifying the disease.

1. BACTERIAL LEAF BLIGHT (Xanthomonas oryzae) - HIGHEST PRIORITY TO IDENTIFY:
   - KEY FEATURE #1: Lesions ALWAYS start from LEAF TIP or LEAF MARGIN (edge) and extend DOWNWARD/INWARD
   - KEY FEATURE #2: Lesions are WIDE BANDS (not thin lines) - typically 3mm or wider, often covering large portions of the leaf width
   - KEY FEATURE #3: The ENTIRE leaf margin is affected, not just isolated spots
   - KEY FEATURE #4: Characteristic YELLOWING/CHLOROSIS (yellow halo) surrounds the affected straw-colored areas
   - Wavy, undulating yellow/cream/white edges where healthy tissue meets diseased tissue
   - Affected areas turn straw-colored, pale yellow, or grayish-white
   - Water-soaked appearance at the advancing edge of the lesion
   - V-shaped yellowing extending from leaf tip downward is HIGHLY characteristic
   - NO individual round/oval spots - it is CONTINUOUS discoloration spreading from margins
   - DIFFERENT FROM Narrow Brown Leaf Spot: BLB lesions are WIDE, start from MARGINS, and have YELLOW HALOS. NBLS lesions are THIN LINES in the CENTER with NO margin involvement.

2. BROWN SPOT (Bipolaris oryzae):
   - OVAL or CIRCULAR brown spots with DISTINCT YELLOW HALO around each spot
   - Spots are LARGE (0.5-2cm in size), clearly visible individual lesions
   - Dark brown/reddish-brown center with lighter margin
   - Spots are well-defined with clear borders
   - Spots appear ANYWHERE on leaf, not specifically from margins
   - Usually scattered but not following leaf veins specifically

3. RICE BLAST (Pyricularia oryzae):
   - Diamond/spindle-shaped lesions with POINTED ENDS (eye-shaped)
   - Gray or white center with BROWN BORDERS
   - Lesions appear IN THE MIDDLE of leaf blade, not from margins
   - Lesions can coalesce into large areas
   - May appear on nodes and neck of panicle

4. SHEATH BLIGHT (Rhizoctonia solani):
   - Oval/irregular lesions on leaf sheath near water level
   - Greenish-gray with dark brown margins
   - Lesions have banded appearance

5. TUNGRO DISEASE (viral):
   - Yellow-orange discoloration of leaves
   - Stunted plant growth
   - Leaves may be mottled

6. LEAF SCALD (Monographella albescens):
   - Zonate (banded) lesions starting from leaf tips
   - Alternating light and dark brown bands

7. LEAF SMUT (Entyloma oryzae) - IMPORTANT TO DISTINGUISH FROM BROWN SPOT:
   - VERY SMALL spots (1-5mm), much SMALLER than Brown Spot
   - Spots are BLACK or VERY DARK BROWN (darker than Brown Spot)
   - Spots appear as TINY SPECKS or FINE DOTS scattered densely
   - NO yellow halo around spots (unlike Brown Spot which has yellow halo)
   - Angular/rectangular shape, may align with leaf veins
   - Surface may appear rough or sooty
   - Very numerous tiny dark specks covering the leaf

8. FALSE SMUT (Ustilaginoidea virens):
   - Large greenish-yellow to orange spore balls on panicle
   - Spore masses replace individual grains
   - Velvety texture on affected grains

9. NARROW BROWN LEAF SPOT (Cercospora janseana) - DIAGNOSE ONLY WHEN STRICT CRITERIA ARE MET:
   - STRICT REQUIREMENT #1: Lesions must be VERY THIN LINES (1-2mm width ONLY, never wider)
   - STRICT REQUIREMENT #2: Lesions must be located ONLY in the CENTER of the leaf blade
   - STRICT REQUIREMENT #3: Leaf MARGINS and TIPS must be COMPLETELY HEALTHY and GREEN (zero edge involvement)
   - STRICT REQUIREMENT #4: NO yellow halos, NO chlorosis around lesions
   - Lesions run parallel to leaf veins as discrete short brown streaks
   - Dark brown color, well-defined thin lines
   - ⚠️ EXCLUSION RULE: If you observe ANY yellowing, whitening, or browning at the leaf margins or tips, this is NOT Narrow Brown Leaf Spot — it is BACTERIAL LEAF BLIGHT instead.
   - ⚠️ EXCLUSION RULE: If lesions are wider than 2mm or appear as bands, this is NOT Narrow Brown Leaf Spot — it is BACTERIAL LEAF BLIGHT.

BANANA PLANT DISEASES:
- Panama Disease/Fusarium Wilt: Yellowing leaves, brown vascular tissue
- Black Sigatoka: Dark brown/black streaks and spots
- Yellow Sigatoka: Yellow streaks progressing to brown spots
- Banana Bunchy Top Disease (BBTV): Stunted growth, bunched leaves
- Anthracnose: Dark sunken lesions on fruit and leaves
- Bacterial Wilt: Wilting, yellowing, brown vascular bundles

Analyze the image and respond with this exact JSON structure:
{
  "disease_detected": true/false,
  "plant_type": "paddy" or "banana" or "unknown",
  "disease_label": "Name of the disease",
  "confidence": number between 0-100,
  "severity": "mild" or "moderate" or "severe",
  "identifier": "disease_identifier_snake_case",
  "description": "Brief description of the disease and visible symptoms",
  "recommended_pesticides": [
    {"name": "Pesticide Name", "dosage": "Recommended dosage", "application": "How to apply"}
  ],
  "cultural_practices": ["Practice 1", "Practice 2"]
}

If the image is not a plant leaf or you cannot identify a disease, set disease_detected to false and provide appropriate values.`;

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { 
            role: 'user', 
            content: [
              { type: 'text', text: 'Analyze this leaf image for plant diseases. Identify if this is a paddy or banana plant, detect any diseases, and provide pesticide recommendations.' },
              { 
                type: 'image_url', 
                image_url: { 
                  url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` 
                } 
              }
            ]
          }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('AI Gateway error:', response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'AI credits exhausted. Please add credits to continue.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: 'Failed to analyze image' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiResponse = await response.json();
    const content = aiResponse.choices?.[0]?.message?.content;
    
    if (!content) {
      console.error('No content in AI response:', aiResponse);
      return new Response(
        JSON.stringify({ error: 'No analysis result from AI' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse the JSON response from the AI
    let analysisResult;
    try {
      // Clean the response - remove markdown code blocks if present
      let cleanContent = content.trim();
      if (cleanContent.startsWith('```json')) {
        cleanContent = cleanContent.slice(7);
      } else if (cleanContent.startsWith('```')) {
        cleanContent = cleanContent.slice(3);
      }
      if (cleanContent.endsWith('```')) {
        cleanContent = cleanContent.slice(0, -3);
      }
      cleanContent = cleanContent.trim();
      
      analysisResult = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Failed to parse AI response:', content, parseError);
      return new Response(
        JSON.stringify({ error: 'Failed to parse analysis result' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify(analysisResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    console.error('Error in analyze-disease function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
