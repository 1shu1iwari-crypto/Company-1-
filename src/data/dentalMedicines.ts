export interface DentalMedicineEntry {
  name: string;
  category: "Analgesic" | "Antibiotic" | "Mouthwash / Gel" | "Anti-inflammatory" | "Gastroprotective" | "Desensitizing" | "Antifungal";
  defaultDosage: string;
  defaultFrequency: string;
  defaultDuration: string;
  keywords: string[];
}

export const DENTAL_MEDICINES: DentalMedicineEntry[] = [
  {
    name: "Amoxicillin",
    category: "Antibiotic",
    defaultDosage: "500 mg",
    defaultFrequency: "Three times daily",
    defaultDuration: "5 days",
    keywords: ["amox", "antibiotic", "abscess", "infection", "swelling", "rct"],
  },
  {
    name: "Amoxicillin + Clavulanic Acid (Augmentin)",
    category: "Antibiotic",
    defaultDosage: "625 mg",
    defaultFrequency: "Twice daily",
    defaultDuration: "5 days",
    keywords: ["augmentin", "amoxclav", "clav", "antibiotic", "severe infection", "cellulitis"],
  },
  {
    name: "Metronidazole",
    category: "Antibiotic",
    defaultDosage: "400 mg",
    defaultFrequency: "Three times daily",
    defaultDuration: "5 days",
    keywords: ["metro", "flagyl", "anaerobic", "gum", "periodontal", "abscess"],
  },
  {
    name: "Clindamycin",
    category: "Antibiotic",
    defaultDosage: "300 mg",
    defaultFrequency: "Three times daily",
    defaultDuration: "5 days",
    keywords: ["clinda", "penicillin allergy", "bone", "antibiotic"],
  },
  {
    name: "Azithromycin",
    category: "Antibiotic",
    defaultDosage: "500 mg",
    defaultFrequency: "Once daily",
    defaultDuration: "3 days",
    keywords: ["azithro", "azee", "antibiotic", "allergy"],
  },
  {
    name: "Ibuprofen",
    category: "Analgesic",
    defaultDosage: "400 mg",
    defaultFrequency: "Twice daily",
    defaultDuration: "3 days",
    keywords: ["ibu", "pain", "toothache", "nsaid", "swelling", "brufen"],
  },
  {
    name: "Ketorolac (Ketorol DT)",
    category: "Analgesic",
    defaultDosage: "10 mg",
    defaultFrequency: "Twice daily",
    defaultDuration: "3 days",
    keywords: ["keto", "ketorol", "severe pain", "post extraction", "toothache"],
  },
  {
    name: "Aceclofenac + Paracetamol",
    category: "Analgesic",
    defaultDosage: "100/325 mg",
    defaultFrequency: "Twice daily",
    defaultDuration: "5 days",
    keywords: ["aceclo", "zerodol", "pain", "inflammation", "jaw"],
  },
  {
    name: "Paracetamol",
    category: "Analgesic",
    defaultDosage: "650 mg",
    defaultFrequency: "As needed (SOS)",
    defaultDuration: "3 days",
    keywords: ["para", "pcm", "dolo", "fever", "mild pain", "crocin"],
  },
  {
    name: "Diclofenac + Serratiopeptidase",
    category: "Anti-inflammatory",
    defaultDosage: "50/10 mg",
    defaultFrequency: "Twice daily",
    defaultDuration: "5 days",
    keywords: ["diclo", "serra", "swelling", "edema", "extraction", "wisdom"],
  },
  {
    name: "Trypsin + Chymotrypsin (Chymoral Forte)",
    category: "Anti-inflammatory",
    defaultDosage: "100,000 AU",
    defaultFrequency: "Twice daily",
    defaultDuration: "5 days",
    keywords: ["chymoral", "swelling", "trauma", "edema", "surgery"],
  },
  {
    name: "Pantoprazole",
    category: "Gastroprotective",
    defaultDosage: "40 mg",
    defaultFrequency: "Once daily",
    defaultDuration: "5 days",
    keywords: ["panto", "pan", "acidity", "gastric", "antacid", "nsaid cover"],
  },
  {
    name: "Chlorhexidine Gluconate Mouthwash (0.2%)",
    category: "Mouthwash / Gel",
    defaultDosage: "10 ml rinse",
    defaultFrequency: "Twice daily",
    defaultDuration: "14 days",
    keywords: ["chlor", "hexidine", "mouthwash", "gums", "gingivitis", "plaque", "rinse"],
  },
  {
    name: "Benzydamine Oral Rinse",
    category: "Mouthwash / Gel",
    defaultDosage: "15 ml gargle",
    defaultFrequency: "Three times daily",
    defaultDuration: "7 days",
    keywords: ["benz", "ulcer", "sore", "mouthwash", "radiation", "throat"],
  },
  {
    name: "Choline Salicylate + Lidocaine Gel (Zytee / Dologel)",
    category: "Mouthwash / Gel",
    defaultDosage: "Topical pea-size",
    defaultFrequency: "Three times daily",
    defaultDuration: "5 days",
    keywords: ["ulcer", "gel", "zytee", "dologel", "numbing", "canker", "topical"],
  },
  {
    name: "Metronidazole + Chlorhexidine Gum Gel (Rexidin-M)",
    category: "Mouthwash / Gel",
    defaultDosage: "Topical application",
    defaultFrequency: "Twice daily",
    defaultDuration: "10 days",
    keywords: ["gum gel", "rexidin", "bleeding gums", "periodontitis", "gel"],
  },
  {
    name: "Potassium Nitrate Toothpaste (Sensodyne / Shy-NM)",
    category: "Desensitizing",
    defaultDosage: "Brush 2 mins",
    defaultFrequency: "Twice daily",
    defaultDuration: "30 days",
    keywords: ["sensitivity", "cold", "hot", "paste", "desensitizing", "enamel"],
  },
  {
    name: "Clotrimazole Mouth Paint (1%)",
    category: "Antifungal",
    defaultDosage: "Apply 3–4 drops",
    defaultFrequency: "Three times daily",
    defaultDuration: "7 days",
    keywords: ["fungal", "thrush", "candid", "white patch", "antifungal"],
  },
];

export const QUICK_DENTAL_KEYWORDS = [
  "amox",
  "pain",
  "swelling",
  "keto",
  "metro",
  "rinse",
  "ulcer",
  "panto",
  "sensitivity",
];

export const DENTAL_PROCEDURES = [
  "Comprehensive Oral Exam & Digital X-Ray",
  "Ultrasonic Scaling & Polishing",
  "Composite Tooth-Colored Filling",
  "Root Canal Therapy (RCT)",
  "Simple Tooth Extraction",
  "Impacted Wisdom Tooth Surgery",
  "Zirconia / PFM Crown Placement",
  "Periodontal Deep Curettage",
  "Clear Aligner / Braces Consultation",
  "Pediatric Fluoride & Sealant Care",
];

export const FDI_TEETH = [
  "18", "17", "16", "15", "14", "13", "12", "11",
  "21", "22", "23", "24", "25", "26", "27", "28",
  "48", "47", "46", "45", "44", "43", "42", "41",
  "31", "32", "33", "34", "35", "36", "37", "38",
];
