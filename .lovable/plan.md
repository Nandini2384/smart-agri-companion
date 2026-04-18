
## Plan: Improve Bacterial Leaf Blight Detection Accuracy

### Problem Analysis
The AI vision model is incorrectly identifying Bacterial Leaf Blight (BLB) as Narrow Brown Leaf Spot. The current prompt structure doesn't provide enough weight to BLB detection, and the differentiation criteria are being overlooked.

### Solution

**1. Restructure the prompt with a DECISION TREE approach**
- Add a step-by-step analysis instruction that FORCES the AI to evaluate BLB characteristics FIRST
- Create explicit "IF-THEN" logic: "IF lesions start from leaf tips/margins → CHECK FOR BLB"

**2. Add stronger visual cue emphasis for BLB**
- Emphasize that BLB lesions are **WIDER** and **BAND-LIKE** (not thin linear streaks)
- Highlight that BLB affects the **ENTIRE MARGIN** of the leaf, not just scattered areas
- Add that BLB has a characteristic **YELLOWING/CHLOROSIS** around affected areas

**3. Add explicit EXCLUSION criteria for Narrow Brown Leaf Spot**
- State clearly: "Only diagnose Narrow Brown Leaf Spot if lesions are STRICTLY THIN LINES (1-2mm width) located ONLY in the center of the leaf blade with NO margin involvement"

**4. Add a verification step**
- Instruct the AI: "Before finalizing as Narrow Brown Leaf Spot, verify that the lesions are NOT starting from leaf margins or tips"

### Files to Modify
- `supabase/functions/analyze-disease/index.ts` - Update the systemPrompt with the improved detection logic
