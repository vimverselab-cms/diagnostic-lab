/* ============================================================
   NIRIKSHA DIAGNOSTICS — catalogue data
   Tests, panels/profiles, sample types, areas, slots, FAQs, reviews.
   Prices are SAMPLE prices for the demo; replace them with your lab's list.
   Descriptions are general and educational: they never interpret results.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- categories ---------------- */
  var categories = [
    { id: 'haematology', name: 'Haematology', icon: 'droplets', blurb: 'Blood cells, clotting and blood group' },
    { id: 'biochemistry', name: 'Biochemistry', icon: 'flask-conical', blurb: 'Liver, kidney, minerals and enzymes' },
    { id: 'hormone', name: 'Hormone', icon: 'dna', blurb: 'Thyroid, fertility and pregnancy hormones' },
    { id: 'diabetes', name: 'Diabetes', icon: 'gauge', blurb: 'Blood glucose and HbA1c' },
    { id: 'cardiac', name: 'Cardiac', icon: 'heart-pulse', blurb: 'Cholesterol and heart-related markers' },
    { id: 'infection', name: 'Infection', icon: 'shield-plus', blurb: 'Fever, dengue, typhoid and hepatitis' },
    { id: 'vitamin', name: 'Vitamin', icon: 'sun', blurb: 'Vitamin D, B12, folate and iron stores' },
    { id: 'urine-stool', name: 'Urine / Stool', icon: 'beaker', blurb: 'Routine examination and culture' }
  ];

  /* ---------------- sample types ---------------- */
  var sampleTypes = {
    'blood-edta': { label: 'Whole blood (EDTA)', group: 'blood', icon: 'droplet', container: 'Lavender-top EDTA tube', volume: '2–3 mL' },
    'blood-serum': { label: 'Serum', group: 'blood', icon: 'droplet', container: 'Gold-top serum tube (SST)', volume: '3–5 mL' },
    'blood-fluoride': { label: 'Fluoride plasma', group: 'blood', icon: 'droplet', container: 'Grey-top fluoride tube', volume: '2 mL' },
    'blood-citrate': { label: 'Citrated plasma', group: 'blood', icon: 'droplet', container: 'Light-blue citrate tube (filled to the line)', volume: '2.7 mL' },
    'blood-culture': { label: 'Whole blood (culture)', group: 'blood', icon: 'droplet', container: 'Blood culture bottle', volume: '8–10 mL (adult)' },
    'urine': { label: 'Urine', group: 'urine', icon: 'beaker', container: 'Clean urine container (mid-stream)', volume: '20–30 mL' },
    'urine-sterile': { label: 'Urine (sterile)', group: 'urine', icon: 'beaker', container: 'Sterile culture container', volume: '10–20 mL' },
    'stool': { label: 'Stool', group: 'stool', icon: 'test-tube', container: 'Clean stool container with spoon', volume: 'About a walnut-sized amount' }
  };

  var sampleGroups = [
    { id: 'blood', name: 'Blood' },
    { id: 'urine', name: 'Urine' },
    { id: 'stool', name: 'Stool' }
  ];

  /* ---------------- tests ----------------
     T(id, name, code, category, sample, fastingHours, turnaroundLabel, turnaroundHours, price, about, extra)
     extra: { aka, prep (test-specific lines), popular, homeCollection, note, measures } */
  var tests = [];
  function T(id, name, code, category, sample, fasting, tat, tatHours, price, about, extra) {
    extra = extra || {};
    tests.push({
      id: id,
      name: name,
      code: code,
      category: category,
      sample: sample,
      container: extra.container || sampleTypes[sample].container,
      fasting: fasting,
      turnaround: tat,
      turnaroundHours: tatHours,
      price: price,
      about: about,
      measures: extra.measures || [],
      preparation: extra.prep || [],
      aka: extra.aka || [],
      popular: !!extra.popular,
      homeCollection: extra.homeCollection !== false,
      note: extra.note || '',
      panels: []
    });
  }

  /* Haematology */
  T('cbc', 'Complete Blood Count (CBC)', 'CBC', 'haematology', 'blood-edta', 0, 'Same day', 6, 400,
    'Counts and describes the main cells in your blood: red cells, white cells and platelets, together with haemoglobin and the red-cell indices. It is one of the most commonly requested routine blood tests.',
    { popular: true, aka: ['full blood count', 'fbc', 'hemogram', 'haemogram', 'blood count', 'cbc with esr'],
      measures: ['Haemoglobin', 'Red cell count and indices (MCV, MCH, MCHC)', 'Total and differential white cell count', 'Platelet count'] });
  T('esr', 'Erythrocyte Sedimentation Rate (ESR)', 'ESR', 'haematology', 'blood-edta', 0, 'Same day', 6, 200,
    'Measures how quickly red blood cells settle to the bottom of an upright tube in one hour. It is a general, non-specific marker and doctors read it alongside other tests.',
    { popular: true, aka: ['sed rate', 'sedimentation'], measures: ['Settling distance in mm after one hour (Westergren method)'] });
  T('hb', 'Haemoglobin (Hb%)', 'HB', 'haematology', 'blood-edta', 0, '4 hours', 4, 200,
    'Measures the amount of haemoglobin, the iron-containing protein in red blood cells that carries oxygen around the body.',
    { aka: ['hemoglobin', 'hb percent'], measures: ['Haemoglobin concentration in g/dL'] });
  T('blood-group', 'Blood Grouping & Rh Typing', 'BG-RH', 'haematology', 'blood-edta', 0, '4 hours', 4, 200,
    'Identifies your ABO blood group (A, B, AB or O) and your Rh factor (positive or negative). People often need it before surgery, for pregnancy records or for blood donation.',
    { aka: ['blood group', 'abo', 'rh factor'], measures: ['ABO group', 'Rh (D) type'] });
  T('pt-inr', 'Prothrombin Time with INR (PT/INR)', 'PT-INR', 'haematology', 'blood-citrate', 0, 'Same day', 6, 700,
    'Measures how long a plasma sample takes to form a clot under standard laboratory conditions. The INR is a standardised way of reporting the result so it can be compared between labs.',
    { aka: ['prothrombin', 'inr', 'clotting time', 'coagulation'],
      measures: ['Prothrombin time in seconds', 'International Normalised Ratio (INR)'],
      prep: ['If you take a blood thinner, tell the technician its name, dose and the time you last took it. Do not stop or change it unless your doctor tells you to.', 'The citrate tube must be filled exactly to the line and reach the lab within a few hours, so a morning slot is best.'] });
  T('pbf', 'Peripheral Blood Film (PBF)', 'PBF', 'haematology', 'blood-edta', 0, '24 hours', 24, 500,
    'A trained technologist examines a thin, stained smear of your blood under a microscope and describes the size, shape and appearance of the blood cells.',
    { aka: ['blood smear', 'blood film', 'peripheral smear'], measures: ['Red cell, white cell and platelet morphology, reported in words'] });

  /* Biochemistry */
  T('sgpt', 'SGPT (ALT)', 'ALT', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures alanine aminotransferase, an enzyme found mainly in liver cells. It is frequently requested as part of a liver function check.',
    { popular: true, aka: ['alt', 'alanine aminotransferase', 'liver enzyme', 'liver test'], measures: ['ALT activity in U/L'] });
  T('sgot', 'SGOT (AST)', 'AST', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures aspartate aminotransferase, an enzyme present in the liver as well as in heart and skeletal muscle.',
    { aka: ['ast', 'aspartate aminotransferase', 'liver enzyme'], measures: ['AST activity in U/L'] });
  T('bilirubin', 'Serum Bilirubin (Total)', 'TBIL', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures bilirubin, a yellow pigment produced when old red blood cells break down. The liver processes it so it can leave the body.',
    { aka: ['jaundice test', 'tbil', 'total bilirubin'], measures: ['Total bilirubin in mg/dL'] });
  T('alp', 'Alkaline Phosphatase (ALP)', 'ALP', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 450,
    'Measures alkaline phosphatase, an enzyme found mostly in the liver and in bone.',
    { aka: ['alkaline phosphatase'], measures: ['ALP activity in U/L'] });
  T('albumin', 'Serum Albumin', 'ALB', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures albumin, the main protein made by the liver. It helps keep fluid inside the blood vessels and carries hormones, medicines and other substances.',
    { aka: ['protein', 'alb'], measures: ['Albumin in g/dL'] });
  T('creatinine', 'Serum Creatinine', 'CREA', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures creatinine, a waste product of normal muscle activity that the kidneys filter out of the blood. Reports often include an estimated glomerular filtration rate (eGFR).',
    { popular: true, aka: ['kidney test', 'renal', 'egfr', 's creatinine'], measures: ['Creatinine in mg/dL', 'eGFR (calculated) where requested'] });
  T('urea', 'Blood Urea', 'UREA', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures urea, a waste product formed when the body breaks down protein. The kidneys clear it from the blood.',
    { aka: ['bun', 'blood urea nitrogen', 'kidney'], measures: ['Urea in mg/dL'] });
  T('uric-acid', 'Serum Uric Acid', 'UA', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 400,
    'Measures uric acid, which forms when the body breaks down purines — substances found in body cells and in some foods.',
    { popular: true, aka: ['gout', 'urate'], measures: ['Uric acid in mg/dL'] });
  T('electrolytes', 'Serum Electrolytes (Na, K, Cl, HCO₃)', 'ELEC', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 1000,
    'Measures sodium, potassium, chloride and bicarbonate — minerals that help control fluid balance and the work of nerves and muscles.',
    { aka: ['sodium', 'potassium', 'chloride', 'bicarbonate', 'na k', 'electrolyte'], measures: ['Sodium (Na⁺)', 'Potassium (K⁺)', 'Chloride (Cl⁻)', 'Bicarbonate (HCO₃⁻)'] });
  T('calcium', 'Serum Calcium', 'CA', 'biochemistry', 'blood-serum', 0, 'Same day', 6, 500,
    'Measures the total calcium in your blood. Calcium is needed for healthy bones and for the normal work of muscles, nerves and the heart.',
    { aka: ['ca', 'bone'], measures: ['Total calcium in mg/dL'] });

  /* Hormone */
  T('tsh', 'Thyroid Stimulating Hormone (TSH)', 'TSH', 'hormone', 'blood-serum', 0, '24 hours', 24, 900,
    'Measures TSH, a hormone made by the pituitary gland that tells the thyroid how much thyroid hormone to produce. It is often the first thyroid test a doctor requests.',
    { popular: true, aka: ['thyroid', 'tsh test'], measures: ['TSH in µIU/mL'],
      prep: ['If you take thyroid medicine, ask your doctor whether the sample should be taken before your daily dose. Do not skip or change a dose on your own.', 'Tell the technician if you take biotin (vitamin B7) supplements, as high doses can affect some hormone tests.'] });
  T('ft4', 'Free T4 (FT4)', 'FT4', 'hormone', 'blood-serum', 0, '24 hours', 24, 1000,
    'Measures free thyroxine, the main hormone released by the thyroid gland that is not bound to proteins in the blood.',
    { aka: ['thyroxine', 't4', 'thyroid'], measures: ['Free T4 in ng/dL'],
      prep: ['Tell the technician about any thyroid medicine or biotin supplement you take.'] });
  T('ft3', 'Free T3 (FT3)', 'FT3', 'hormone', 'blood-serum', 0, '24 hours', 24, 1000,
    'Measures free triiodothyronine, the more active form of thyroid hormone, in the portion that is not bound to proteins.',
    { aka: ['triiodothyronine', 't3', 'thyroid'], measures: ['Free T3 in pg/mL'],
      prep: ['Tell the technician about any thyroid medicine or biotin supplement you take.'] });
  T('anti-tpo', 'Anti-TPO Antibody', 'ATPO', 'hormone', 'blood-serum', 0, '48 hours', 48, 1800,
    'Detects antibodies against thyroid peroxidase, an enzyme in the thyroid gland. Doctors may request it alongside other thyroid tests.',
    { aka: ['thyroid antibody', 'tpo', 'anti thyroid peroxidase'], measures: ['Anti-TPO antibody in IU/mL'] });
  T('prolactin', 'Serum Prolactin', 'PRL', 'hormone', 'blood-serum', 0, '24 hours', 24, 1200,
    'Measures prolactin, a hormone made by the pituitary gland that is involved in breast milk production and has other roles in the body.',
    { aka: ['prl'], measures: ['Prolactin in ng/mL'],
      prep: ['A morning sample is usually preferred. Sit and rest quietly for a few minutes before the sample is taken.'] });
  T('fsh', 'Follicle Stimulating Hormone (FSH)', 'FSH', 'hormone', 'blood-serum', 0, '24 hours', 24, 1000,
    'Measures FSH, a pituitary hormone involved in the menstrual cycle and in egg and sperm production.',
    { aka: ['fertility', 'follicle stimulating'], measures: ['FSH in mIU/mL'],
      prep: ['Your doctor may ask for the sample on a particular day of the menstrual cycle. Book the slot for the day they advise.'] });
  T('lh', 'Luteinising Hormone (LH)', 'LH', 'hormone', 'blood-serum', 0, '24 hours', 24, 1000,
    'Measures LH, a pituitary hormone that works with FSH in the menstrual cycle and in reproductive health.',
    { aka: ['fertility', 'luteinizing'], measures: ['LH in mIU/mL'],
      prep: ['Your doctor may ask for the sample on a particular day of the menstrual cycle. Book the slot for the day they advise.'] });
  T('bhcg', 'Serum Beta hCG (Quantitative)', 'BHCG', 'hormone', 'blood-serum', 0, 'Same day', 6, 1000,
    'Measures the amount of the hormone hCG in the blood and reports it as a number. It is commonly requested to confirm and follow a pregnancy.',
    { aka: ['pregnancy test', 'hcg', 'beta hcg'], measures: ['Beta hCG in mIU/mL'] });

  /* Diabetes */
  T('fbs', 'Fasting Blood Sugar (FBS)', 'FBS', 'diabetes', 'blood-fluoride', 8, '4 hours', 4, 150,
    'Measures the level of glucose (sugar) in your blood after at least 8 hours without food.',
    { popular: true, aka: ['fasting glucose', 'fbg', 'sugar', 'blood sugar', 'glucose'], measures: ['Plasma glucose in mmol/L'] });
  T('rbs', 'Random Blood Sugar (RBS)', 'RBS', 'diabetes', 'blood-fluoride', 0, '4 hours', 4, 150,
    'Measures blood glucose at any time of day, without regard to when you last ate.',
    { aka: ['random glucose', 'sugar', 'blood sugar', 'glucose'], measures: ['Plasma glucose in mmol/L'] });
  T('2habf', 'Blood Sugar 2 Hours After Breakfast (2HABF)', '2HABF', 'diabetes', 'blood-fluoride', 0, '4 hours', 4, 150,
    'Measures blood glucose two hours after you begin a normal breakfast. It is often booked together with a fasting blood sugar.',
    { popular: true, aka: ['post prandial', 'pp sugar', 'abf', 'after breakfast', 'glucose'], measures: ['Plasma glucose in mmol/L'],
      prep: ['Eat your usual breakfast and note the time you started eating. The sample is taken exactly 2 hours later.', 'If you also booked a fasting sugar, the technician takes that sample first and you eat breakfast after it. Write your breakfast time in the booking note so the second visit can be timed.'] });
  T('hba1c', 'HbA1c (Glycated Haemoglobin)', 'HBA1C', 'diabetes', 'blood-edta', 0, '24 hours', 24, 1200,
    'Reflects your average blood glucose over roughly the past two to three months by measuring the share of haemoglobin that has glucose attached to it.',
    { popular: true, aka: ['a1c', 'glycated', 'glycosylated', 'average sugar', 'diabetes'], measures: ['HbA1c in % and mmol/mol'] });
  T('ogtt', 'Oral Glucose Tolerance Test (OGTT)', 'OGTT', 'diabetes', 'blood-fluoride', 10, 'Same day', 8, 500,
    'Measures how your body handles a standard glucose drink. Blood is taken while fasting and again two hours after the drink.',
    { aka: ['glucose tolerance', 'gtt', '75g glucose'], homeCollection: false,
      measures: ['Fasting plasma glucose', 'Plasma glucose 2 hours after 75 g glucose'],
      note: 'Done at the lab, because the patient rests there for two hours between samples.',
      prep: ['Stay seated and rested at the lab between the two samples. Avoid eating, smoking or walking about during the two hours.'] });
  T('microalbumin', 'Urine Microalbumin (ACR)', 'UACR', 'diabetes', 'urine', 0, '24 hours', 24, 900,
    'Measures small amounts of albumin (a protein) in urine, usually reported as a ratio to urine creatinine (ACR).',
    { aka: ['acr', 'albumin creatinine ratio', 'urine protein', 'kidney'], measures: ['Urine albumin', 'Urine creatinine', 'Albumin-to-creatinine ratio (ACR)'],
      prep: ['A first-morning urine sample is often preferred.'] });

  /* Cardiac */
  T('lipid', 'Lipid Profile (Fasting)', 'LIPID', 'cardiac', 'blood-serum', 10, 'Same day', 6, 1300,
    'Measures the fats carried in your blood: total cholesterol, triglycerides, HDL cholesterol and LDL cholesterol.',
    { popular: true, aka: ['cholesterol', 'triglyceride', 'hdl', 'ldl', 'lipids', 'fasting lipid'],
      measures: ['Total cholesterol', 'Triglycerides', 'HDL cholesterol', 'LDL cholesterol', 'Cholesterol ratios'],
      prep: ['Avoid a heavy, fatty meal and alcohol the evening before your sample.'] });
  T('troponin-i', 'Troponin I', 'TROP-I', 'cardiac', 'blood-serum', 0, '2 hours', 2, 1800,
    'Measures troponin I, a protein found in heart muscle. Doctors request it when they need to check for heart muscle injury.',
    { aka: ['troponin', 'cardiac marker', 'trop'], homeCollection: false, measures: ['Troponin I in ng/mL'],
      note: 'If you have chest pain or breathlessness now, go to the nearest emergency department or call 999. Do not wait for a home collection.' });
  T('hs-crp', 'High-Sensitivity CRP (hs-CRP)', 'HSCRP', 'cardiac', 'blood-serum', 0, '24 hours', 24, 1200,
    'Measures very low levels of C-reactive protein, a marker of inflammation. Doctors may use it as one of several factors when looking at heart health.',
    { aka: ['hscrp', 'cardio crp', 'inflammation'], measures: ['hs-CRP in mg/L'] });
  T('homocysteine', 'Serum Homocysteine', 'HCY', 'cardiac', 'blood-serum', 8, '48 hours', 48, 2500,
    'Measures homocysteine, an amino acid in the blood. Its level is linked with vitamin B12, folate and B6 status.',
    { aka: ['hcy'], measures: ['Homocysteine in µmol/L'] });

  /* Infection */
  T('crp', 'C-Reactive Protein (CRP)', 'CRP', 'infection', 'blood-serum', 0, 'Same day', 6, 700,
    'Measures CRP, a protein made by the liver that rises when there is inflammation in the body. It does not show where the inflammation is or what is causing it.',
    { popular: true, aka: ['c reactive protein', 'inflammation', 'fever'], measures: ['CRP in mg/L'] });
  T('widal', 'Widal Test', 'WIDAL', 'infection', 'blood-serum', 0, 'Same day', 6, 450,
    'Detects antibodies against Salmonella antigens in the blood. Doctors read it together with symptoms and other tests such as a blood culture.',
    { aka: ['typhoid', 'salmonella', 'fever'], measures: ['Antibody titres against S. Typhi O and H, and Paratyphi antigens'] });
  T('dengue-ns1', 'Dengue NS1 Antigen', 'NS1', 'infection', 'blood-serum', 0, '4 hours', 4, 500,
    'Looks for the NS1 protein of the dengue virus, which can be found in the blood in the first days of the illness.',
    { popular: true, aka: ['dengue', 'ns1', 'fever'], measures: ['NS1 antigen: detected or not detected'],
      note: 'During outbreaks the price of dengue tests may follow official guidance; the lab confirms the current rate on WhatsApp.' });
  T('dengue-ab', 'Dengue IgG / IgM Antibody', 'DENG-AB', 'infection', 'blood-serum', 0, '4 hours', 4, 900,
    'Detects antibodies the body makes against the dengue virus. IgM usually appears a few days into the illness and IgG later.',
    { aka: ['dengue', 'igg', 'igm', 'fever'], measures: ['Dengue IgM', 'Dengue IgG'] });
  T('hbsag', 'HBsAg (Hepatitis B Surface Antigen)', 'HBSAG', 'infection', 'blood-serum', 0, 'Same day', 6, 600,
    'Looks for a protein on the surface of the hepatitis B virus. It is often requested for screening, for example before surgery or during pregnancy.',
    { aka: ['hepatitis b', 'hbs', 'jaundice'], measures: ['HBsAg: reactive or non-reactive'] });
  T('malaria', 'Malaria Parasite (MP / ICT)', 'MP', 'infection', 'blood-edta', 0, '4 hours', 4, 500,
    'Looks for malaria parasites in a blood film and with a rapid antigen test.',
    { aka: ['mp', 'malaria', 'fever', 'ict'], measures: ['Blood film for malaria parasites', 'Rapid antigen (ICT) for P. falciparum / P. vivax'] });
  T('typhidot', 'Typhidot (IgM)', 'TYPH', 'infection', 'blood-serum', 0, 'Same day', 6, 900,
    'A rapid test that detects IgM antibodies against Salmonella Typhi. Doctors read it together with other findings.',
    { aka: ['typhoid', 'fever'], measures: ['S. Typhi IgM: positive or negative'] });
  T('blood-culture', 'Blood Culture & Sensitivity', 'BCS', 'infection', 'blood-culture', 0, '3–5 days', 96, 1500,
    'Blood is placed in a culture bottle and incubated to see whether bacteria grow. If they do, the lab identifies them and tests which antibiotics work against them.',
    { aka: ['culture', 'bacteria', 'sepsis', 'fever', 'c/s'], measures: ['Growth or no growth', 'Organism identification', 'Antibiotic sensitivity, when growth occurs'],
      prep: ['Ideally collected before antibiotics are started. If you already take an antibiotic, tell the technician its name — do not stop it unless your doctor tells you to.'] });

  /* Vitamin */
  T('vitd', '25-OH Vitamin D', 'VITD', 'vitamin', 'blood-serum', 0, '48 hours', 48, 3500,
    'Measures 25-hydroxyvitamin D, the main form of vitamin D circulating in the blood. Vitamin D helps the body absorb calcium.',
    { popular: true, aka: ['vitamin d', 'vit d', 'd3', '25 hydroxy'], measures: ['Total 25-OH vitamin D in ng/mL'],
      prep: ['Tell the technician if you take vitamin D supplements and how often.'] });
  T('b12', 'Vitamin B12', 'B12', 'vitamin', 'blood-serum', 0, '48 hours', 48, 2000,
    'Measures vitamin B12 (cobalamin), which the body needs to make red blood cells and to keep nerves healthy.',
    { popular: true, aka: ['cobalamin', 'vit b12', 'b 12'], measures: ['Vitamin B12 in pg/mL'],
      prep: ['Tell the technician if you take B12 tablets or injections.'] });
  T('folate', 'Serum Folate', 'FOL', 'vitamin', 'blood-serum', 0, '48 hours', 48, 1800,
    'Measures folate (vitamin B9), which the body needs to make healthy cells, including red blood cells.',
    { aka: ['folic acid', 'b9'], measures: ['Folate in ng/mL'] });
  T('ferritin', 'Serum Ferritin', 'FERR', 'vitamin', 'blood-serum', 0, '24 hours', 24, 1400,
    'Measures ferritin, the protein that stores iron inside the body. Its level reflects the body\'s iron stores.',
    { popular: true, aka: ['iron store', 'iron'], measures: ['Ferritin in ng/mL'] });
  T('iron', 'Serum Iron & TIBC', 'FE-TIBC', 'vitamin', 'blood-serum', 0, '24 hours', 24, 1200,
    'Measures the iron in your blood and how much iron the blood\'s carrier protein could bind (TIBC), with the transferrin saturation.',
    { aka: ['iron', 'tibc', 'transferrin'], measures: ['Serum iron', 'Total iron-binding capacity (TIBC)', 'Transferrin saturation'],
      prep: ['A morning sample is preferred. If you take iron tablets, ask your doctor whether to take that day\'s dose after the sample.'] });

  /* Urine / Stool */
  T('urine-re', 'Urine Routine Examination (R/E)', 'URE', 'urine-stool', 'urine', 0, '4 hours', 4, 300,
    'Checks the physical appearance, chemistry and microscopy of a urine sample, such as colour, protein, sugar and cells.',
    { popular: true, aka: ['urine test', 'urinalysis', 'urine r/e', 'urine re', 'rme'], measures: ['Physical examination', 'Chemical examination (protein, sugar, pH and more)', 'Microscopic examination'],
      prep: ['A first-morning sample is often preferred.', 'If you are menstruating, tell the technician; the test may be better done a few days later.'] });
  T('urine-cs', 'Urine Culture & Sensitivity (C/S)', 'UCS', 'urine-stool', 'urine-sterile', 0, '48–72 hours', 72, 900,
    'Urine is cultured to see whether bacteria grow. If they do, the lab identifies them and tests which antibiotics work against them.',
    { aka: ['urine culture', 'uti', 'c/s', 'cs'], measures: ['Growth or no growth', 'Colony count', 'Antibiotic sensitivity, when growth occurs'],
      prep: ['Use the sterile container only, and do not touch its inside or the inside of the lid.', 'If you already take an antibiotic, tell the technician its name — do not stop it unless your doctor tells you to.'] });
  T('stool-re', 'Stool Routine Examination (R/E)', 'SRE', 'urine-stool', 'stool', 0, 'Same day', 6, 300,
    'Examines a stool sample for its appearance and, under the microscope, for cells, ova, cysts and parasites.',
    { aka: ['stool test', 'stool r/e', 'stool re', 'ova', 'parasite'], measures: ['Physical examination', 'Microscopic examination for ova, cysts and cells'] });
  T('stool-obt', 'Stool Occult Blood Test (OBT)', 'OBT', 'urine-stool', 'stool', 0, 'Same day', 6, 400,
    'Looks for small amounts of blood in stool that cannot be seen with the eye.',
    { aka: ['occult blood', 'fobt', 'hidden blood'], measures: ['Occult blood: positive or negative'] });

  /* ---------------- panels: health-check packages and profiles ---------------- */
  var panels = [
    { id: 'pk-basic', kind: 'package', name: 'Basic Health Check', short: 'Basic',
      tests: ['cbc', 'fbs', 'lipid', 'sgpt', 'creatinine', 'urine-re'], price: 2200,
      idealFor: 'Adults who want a yearly baseline', blurb: 'Blood count, fasting sugar, cholesterol, liver and kidney markers and a urine check.' },
    { id: 'pk-advanced', kind: 'package', name: 'Advanced Health Check', short: 'Advanced',
      tests: ['cbc', 'esr', 'fbs', 'hba1c', 'lipid', 'sgpt', 'sgot', 'bilirubin', 'creatinine', 'uric-acid', 'electrolytes', 'tsh', 'vitd', 'b12', 'crp', 'urine-re'], price: 9500,
      idealFor: 'Adults over 35 and busy professionals', blurb: 'The wide annual screen: metabolic, liver, kidney, thyroid, vitamins and inflammation.', featured: true },
    { id: 'pk-diabetes', kind: 'package', name: 'Diabetes Care', short: 'Diabetes',
      tests: ['fbs', '2habf', 'hba1c', 'lipid', 'creatinine', 'microalbumin', 'urine-re', 'sgpt'], price: 3800,
      idealFor: 'People monitoring blood sugar with their doctor', blurb: 'Sugar before and after breakfast, HbA1c, plus kidney, liver and cholesterol checks.' },
    { id: 'pk-women', kind: 'package', name: "Women's Health", short: "Women's",
      tests: ['cbc', 'tsh', 'ft4', 'ferritin', 'vitd', 'b12', 'calcium', 'fbs', 'urine-re'], price: 8200,
      idealFor: 'Women of any age, with a focus on energy and bone health', blurb: 'Blood count, thyroid, iron stores, vitamin D, B12, calcium and sugar.' },
    { id: 'pk-cardiac', kind: 'package', name: 'Cardiac Risk Check', short: 'Cardiac',
      tests: ['lipid', 'hs-crp', 'homocysteine', 'fbs', 'hba1c', 'creatinine', 'electrolytes', 'uric-acid'], price: 6400,
      idealFor: 'Adults with a family history your doctor wants to follow', blurb: 'Cholesterol, hs-CRP, homocysteine, sugar, kidney and electrolytes in one fasting visit.' },
    { id: 'pf-liver', kind: 'profile', name: 'Liver Function Profile', short: 'Liver',
      tests: ['sgpt', 'sgot', 'alp', 'bilirubin', 'albumin'], price: 1650,
      idealFor: 'A quick liver panel', blurb: 'ALT, AST, ALP, bilirubin and albumin.' },
    { id: 'pf-kidney', kind: 'profile', name: 'Kidney Function Profile', short: 'Kidney',
      tests: ['creatinine', 'urea', 'uric-acid', 'electrolytes', 'urine-re'], price: 2100,
      idealFor: 'A quick kidney panel', blurb: 'Creatinine with eGFR, urea, uric acid, electrolytes and urine R/E.' },
    { id: 'pf-thyroid', kind: 'profile', name: 'Thyroid Profile', short: 'Thyroid',
      tests: ['tsh', 'ft3', 'ft4'], price: 2500,
      idealFor: 'A complete thyroid hormone set', blurb: 'TSH, free T3 and free T4.' },
    { id: 'pf-fever', kind: 'profile', name: 'Fever Profile', short: 'Fever',
      tests: ['cbc', 'crp', 'dengue-ns1', 'malaria', 'widal', 'urine-re'], price: 2300,
      idealFor: 'When your doctor asks for fever screening', blurb: 'Blood count, CRP, dengue NS1, malaria, Widal and urine R/E.' }
  ];

  /* ---------------- collection slots and areas ---------------- */
  var slotWindows = [
    { id: 'early', label: 'Early morning', time: '6:30 – 9:00 am', startHour: 6.5, fastingFriendly: true },
    { id: 'morning', label: 'Late morning', time: '9:00 am – 12:00 pm', startHour: 9, fastingFriendly: false },
    { id: 'afternoon', label: 'Afternoon', time: '3:00 – 6:00 pm', startHour: 15, fastingFriendly: false }
  ];

  /* zone "inner" uses CONFIG.collection.feeInsideCity, "outer" uses CONFIG.collection.feeOuterZone */
  var areas = [
    { id: 'dhanmondi', name: 'Dhanmondi', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'mohammadpur', name: 'Mohammadpur', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'lalmatia', name: 'Lalmatia', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'kalabagan', name: 'Kalabagan & Green Road', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'shyamoli', name: 'Shyamoli & Adabor', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'farmgate', name: 'Farmgate & Karwan Bazar', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'tejgaon', name: 'Tejgaon', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'mohakhali', name: 'Mohakhali', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'gulshan', name: 'Gulshan', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'banani', name: 'Banani', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'baridhara', name: 'Baridhara & DOHS', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'mirpur', name: 'Mirpur 1–14', zone: 'inner', slots: ['early', 'morning', 'afternoon'] },
    { id: 'uttara', name: 'Uttara', zone: 'outer', slots: ['early', 'morning', 'afternoon'] },
    { id: 'bashundhara', name: 'Bashundhara R/A', zone: 'outer', slots: ['early', 'morning', 'afternoon'] },
    { id: 'badda', name: 'Badda & Rampura', zone: 'outer', slots: ['early', 'morning', 'afternoon'] },
    { id: 'khilgaon', name: 'Khilgaon & Malibagh', zone: 'outer', slots: ['early', 'morning'] },
    { id: 'motijheel', name: 'Motijheel & Paltan', zone: 'outer', slots: ['early', 'morning'] },
    { id: 'old-dhaka', name: 'Old Dhaka (Lalbagh, Chawkbazar)', zone: 'outer', slots: ['early', 'morning'] },
    { id: 'jatrabari', name: 'Jatrabari & Demra', zone: 'outer', slots: ['early'] }
  ];

  /* ---------------- reviews ---------------- */
  var ratings = { average: 4.8, total: 1286, distribution: [1094, 148, 29, 9, 6] }; /* 5★ … 1★ */
  var reviews = [
    { name: 'Farhana Rahman', area: 'Dhanmondi', rating: 5, avatar: 'https://i.pravatar.cc/120?img=47', tests: 'Advanced Health Check',
      text: 'The technician came at 7 am sharp, labelled every tube in front of us and kept them in a cold box. The PDF report arrived on WhatsApp the next evening.' },
    { name: 'Tanvir Ahmed', area: 'Uttara', rating: 5, avatar: 'https://i.pravatar.cc/120?img=12', tests: 'Diabetes Care',
      text: 'Booking my father\'s fasting and after-breakfast sugar was simple. They timed the second visit exactly two hours after his breakfast.' },
    { name: 'Nusrat Jahan', area: 'Mirpur 10', rating: 5, avatar: 'https://i.pravatar.cc/120?img=45', tests: 'Thyroid Profile',
      text: 'Clear preparation notes and a calm, friendly collector. No pressure to add extra tests — they only took what my doctor wrote.' },
    { name: 'Mahmudul Hasan', area: 'Gulshan', rating: 4, avatar: 'https://i.pravatar.cc/120?img=33', tests: 'Lipid Profile, HbA1c',
      text: 'Slot was full the first morning, so I took the next day at 6:30. Everything else was smooth and the invoice matched the WhatsApp quote.' },
    { name: 'Sharmin Akter', area: 'Mohammadpur', rating: 5, avatar: 'https://i.pravatar.cc/120?img=44', tests: 'CBC, Dengue NS1',
      text: 'During dengue season they still came the same afternoon. The report was ready in a few hours and I took it straight to my doctor.' },
    { name: 'Rafiqul Islam', area: 'Bashundhara R/A', rating: 5, avatar: 'https://i.pravatar.cc/120?img=59', tests: 'Kidney Function Profile',
      text: 'My mother is 74 and cannot travel easily. The technician was patient, explained each step and took the sample on the first try.' },
    { name: 'Ayesha Siddiqua', area: 'Banani', rating: 5, avatar: 'https://i.pravatar.cc/120?img=32', tests: "Women's Health",
      text: 'I liked that the site shows the container and turnaround for each test. The package saved me a good amount compared with single tests.' },
    { name: 'Imran Chowdhury', area: 'Khilgaon', rating: 4, avatar: 'https://i.pravatar.cc/120?img=68', tests: 'Urine Culture',
      text: 'Culture took three days as they said it would. They sent a WhatsApp update when the report was signed, which I appreciated.' }
  ];

  /* ---------------- FAQs ----------------
     {feeInner}, {feeOuter} and {freeAbove} are filled in from CONFIG when shown. */
  var faqs = [
    { q: 'Which areas do you cover for home collection?',
      a: 'We collect across most of Dhaka city — from Uttara and Bashundhara to Dhanmondi, Mirpur, Old Dhaka and Jatrabari. Pick your area in the booking form to see which time windows are available there.' },
    { q: 'How much is the home collection fee?',
      a: 'Collection costs {feeInner} in central areas and {feeOuter} in outer areas. It is free when your tests total {freeAbove} or more. The fee is shown before you send your booking.' },
    { q: 'Do I pay on this website?',
      a: 'No. Nothing is charged here. You pay the technician at the visit, by cash or mobile banking, against a printed invoice — or at the lab counter if you visit us.' },
    { q: 'Is my visit confirmed when I send the WhatsApp message?',
      a: 'Not yet. Your message is a request. The lab replies on WhatsApp to confirm the technician, the slot and the final bill. Only then is the visit booked.' },
    { q: 'How do I receive my report?',
      a: 'Reports are released by the lab after review and sent as a PDF on WhatsApp and email. A printed copy can be collected from the lab or delivered on request. Results are never shown on this website.' },
    { q: 'Can you explain what my results mean?',
      a: 'We report each value against the lab\'s reference range, but we do not interpret results or give medical advice. Please discuss your report with your doctor, who knows your history.' },
    { q: 'Should I stop my medicine before a test?',
      a: 'Do not stop or change any prescribed medicine for a test unless your doctor tells you to. Tell the technician what you take; for some tests your doctor may advise when to take your dose.' },
    { q: 'Can you collect from children and elderly patients?',
      a: 'Yes. Our technicians are trained for children and older adults. Please tell us the patient\'s age when booking so we send the right equipment, and keep a family member present.' },
    { q: 'How is my sample kept safe on the way to the lab?',
      a: 'Every tube is barcode-labelled at your home in front of you, sealed in a bio-safety bag and carried in a temperature-controlled box. It reaches the lab within the time each test needs.' },
    { q: 'Can I reschedule or cancel?',
      a: 'Yes — just reply on the same WhatsApp chat before the technician leaves the lab. There is no charge for rescheduling or cancelling before the visit.' },
    { q: 'What if my doctor adds a test later?',
      a: 'Send the new prescription on WhatsApp. If the extra test can use the same sample we add it; otherwise we arrange another visit. The final bill is updated before anything is charged.' }
  ];

  /* ---------------- derived values ---------------- */
  var testById = {};
  tests.forEach(function (t) { testById[t.id] = t; });

  panels.forEach(function (p) {
    p.tests = p.tests.filter(function (id) { return !!testById[id]; });
    var sum = p.tests.reduce(function (acc, id) { return acc + testById[id].price; }, 0);
    p.individual = sum;
    p.saving = Math.max(0, sum - p.price);
    p.fasting = p.tests.reduce(function (m, id) { return Math.max(m, testById[id].fasting); }, 0);
    p.turnaroundHours = p.tests.reduce(function (m, id) { return Math.max(m, testById[id].turnaroundHours); }, 0);
    p.tests.forEach(function (id) { testById[id].panels.push(p.id); });
  });

  window.DATA = {
    categories: categories,
    sampleTypes: sampleTypes,
    sampleGroups: sampleGroups,
    tests: tests,
    panels: panels,
    slotWindows: slotWindows,
    areas: areas,
    ratings: ratings,
    reviews: reviews,
    faqs: faqs
  };
})();
