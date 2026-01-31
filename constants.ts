
export const SUBJECTS = [
  'Mathematics',
  'Science',
  'Computing',
  'English',
  'STEM',
  'History',
  'Geography',
  'Art'
];

export const GRADES = [
  'Primary 1', 'Primary 2', 'Primary 3', 'Primary 4', 'Primary 5', 'Primary 6',
  'Secondary 1', 'Secondary 2', 'Secondary 3', 'Secondary 4', 'Secondary 5', 'Secondary 6'
];

export const LANGUAGES = [
  'English',
  'Thai',
  'Chinese',
  'Spanish',
  'French'
];

export const CURRICULUMS = [
  'Thai National Curriculum (B.E. 2551)',
  'Common Core State Standards (CCSS)',
  'International Baccalaureate (IB) PYP/MYP',
  'Cambridge International',
  'UK National Curriculum'
];

export const LESSON_PLAN_FORMATS = [
  '5E Model (Engage, Explore, Explain, Elaborate, Evaluate)',
  'Traditional (Introduction, Direct Instruction, Guided Practice, Independent Practice, Closure)',
  'Project-Based Learning (PBL)',
  'Inquiry-Based Learning',
  'Understanding by Design (UbD)'
];

export const INTERACTIVE_ELEMENT_TYPES = [
  'AI Choice (Best Fit)',
  'Quiz (Multiple Choice)',
  'Flashcards',
  'Drag & Drop Sorting',
  'Interactive Timeline',
  'Simple Simulation',
  'Matching Game'
];

export const EXAM_FORMATS = [
  'Multiple Choice Only',
  'Mixed Format (MCQ + Short Answer + Essay)',
  'Essay-Based',
  'Practical/Performance-Based',
  'Sectioned (Part A, Part B, Part C)'
];

export const EXAM_QUESTION_TYPES = [
  'Multiple Choice Questions (MCQ)',
  'Short Answer Questions',
  'Essay Questions',
  'True/False',
  'Fill in the Blanks',
  'Matching Questions',
  'Problem Solving',
  'Case Studies'
];

export const EXAM_DIFFICULTY = ['Easy', 'Medium', 'Hard', 'Mixed'];

export const EDUCATIONAL_QUOTES = [
  "Education is the most powerful weapon which you can use to change the world. - Nelson Mandela",
  "The beautiful thing about learning is that no one can take it away from you. - B.B. King",
  "Education is not preparation for life; education is life itself. - John Dewey",
  "The more that you read, the more things you will know. - Dr. Seuss",
  "Teaching is the greatest act of optimism. - Colleen Wilcox"
];

// Sample Mock Data for fallback when no API key is present
export const MOCK_LESSON_PLAN = {
  title: "Understanding Photosynthesis: Energy Conversion in Plants",
  objectives: [
    "Students will be able to explain the overall equation for photosynthesis and identify reactants and products",
    "Students will describe the structure and function of chloroplasts in plant cells",
    "Students will analyze the light-dependent and light-independent reactions, including their roles and locations",
    "Students will evaluate how environmental factors (light intensity, CO2 concentration, temperature) affect the rate of photosynthesis",
    "Students will apply knowledge to design a controlled experiment testing one factor influencing photosynthetic rate"
  ],
  materials: [
    "Fresh elodea or hydrilla plants (1 per group)",
    "LED grow lights with adjustable intensity controls",
    "Sodium bicarbonate solution (carbon source)",
    "Beakers and test tubes",
    "Glass funnels and measuring cylinders for gas collection",
    "Chlorophyll extraction kit (acetone, filter paper, spinach leaves)",
    "Spectrophotometer for measuring light absorption",
    "Photosynthesis diagram handouts with labeled parts",
    "Interactive whiteboard with photosynthesis animation",
    "Student workbooks with data recording tables",
    "Safety goggles and lab coats",
    "Stopwatches for timing experiments"
  ],
  standardsTable: [
    {
      code: "NGSS.HS-LS1-5",
      description: "Construct a scientific explanation based on evidence for how the structure of DNA determines the structure of proteins which carry out the essential functions of life through systems of specialized cells."
    },
    {
      code: "CCSS.ELA-LITERACY.RST.9-10.3",
      description: "Follow precisely a complex multistep procedure when carrying out experiments, taking measurements, or performing technical tasks."
    },
    {
      code: "IB MYP Criteria B - Scientific Knowledge",
      description: "Explain how science is applied to address a specific problem or issue in both local and global contexts."
    }
  ],
  differentiation: {
    advanced_red: "Design and conduct an experiment comparing C3 vs C4 photosynthetic efficiency under different light wavelengths. Calculate quantum yield and present findings in scientific format with error analysis.",
    normal_green: "Complete standard experiment measuring oxygen production at varying light intensities (0, 25, 50, 75, 100%). Record data in provided tables, create graph, and draw conclusions about light-saturation point.",
    support_purple: "Use pre-labeled diagrams to identify chloroplast structures. Work with peer partner for gas collection measurement. Provide sentence stems for observations (e.g., 'At 25% light, I noticed...')"
  },
  sections: [
    {
      title: "Engage: Activating Prior Knowledge",
      duration: "12 minutes",
      content: "Begin with compelling hook: 'Imagine you could make food using just sunlight, water, and air. No grocery store, no kitchen, no farming. Plants do exactly this every day!' Conduct quick think-pair-share activity: students write one thing they know about how plants make food, discuss with partner, then share with class. Display images of diverse ecosystems (rainforest, desert, ocean) and ask: 'All these plants photosynthesize, but they face different challenges. What resources might be limited in each environment?' Introduce key vocabulary via word wall: chloroplast, chlorophyll, thylakoid, stroma, light-dependent reactions, Calvin cycle, stomata. Show 30-second time-lapse video of plant growth to spark curiosity."
    },
    {
      title: "Explore: Hands-On Investigation",
      duration: "18 minutes",
      content: "Students work in groups of 4-5 to conduct elodea oxygen production experiment. Procedure: (1) Fill test tube with elodea, add sodium bicarbonate solution, (2) Position LED light at 10cm distance, (3) Count bubbles for 2 minutes, record in table, (4) Move light to 20cm, repeat measurement, (5) Move to 30cm, repeat. Teacher circulates asking guiding questions: 'What pattern do you notice?', 'Why do bubbles form?', 'What relationship exists between distance and bubble count?'. Students graph their results: distance on x-axis, bubbles/minute on y-axis. Groups prepare 3-minute presentation of findings including: hypothesis, method, data analysis, conclusion. Emphasis on identifying experimental variables (independent: light distance; dependent: bubble rate; controlled: plant type, temperature)."
    },
    {
      title: "Explain: Direct Instruction",
      duration: "20 minutes",
      content: "Use interactive whiteboard animation showing chloroplast structure, labeling thylakoid membranes (site of light reactions) and stroma (site of Calvin cycle). Present overall equation: 6CO2 + 6H2O + light energy → C6H12O6 + 6O2. Break down step-by-step: LIGHT-DEPENDENT REACTIONS occur in thylakoid membranes: (1) Light strikes chlorophyll → electrons excited, (2) Water molecules split (photolysis) releasing O2 as byproduct, (3) Electron transport chain generates ATP and NADPH, (4) Explain that this is 'charging the battery'. LIGHT-INDEPENDENT REACTIONS (Calvin Cycle) occur in stroma: (1) CO2 combines with RuBP (5-carbon), (2) ATP and NADPH provide energy to convert to 3PGA, (3) G3P molecules form, some recycled, some combine to make glucose. Use analogy: Light reactions = charging battery (storing energy in ATP/NADPH), Calvin cycle = using battery to build glucose. Display absorption spectrum showing chlorophyll peaks at blue and red wavelengths, explaining why plants appear green."
    },
    {
      title: "Elaborate: Application and Extension",
      duration: "15 minutes",
      content: "Case study analysis: Present data from agricultural study showing tomato yield increase from 10 tons/hectare to 15 tons/hectare after implementing CO2 enrichment in greenhouse. Small groups analyze: (1) How does this relate to limiting factors in photosynthesis?, (2) What trade-offs might exist (cost, energy consumption)?, (3) Calculate percentage increase. Groups brainstorm and sketch 3 methods to enhance photosynthesis in different environments: desert (water conservation), rainforest (light capture), ocean (nutrient access). Extension for advanced students: Research CAM photosynthesis in cactus vs. C4 in corn, present comparison table including stomatal opening patterns, water-use efficiency, optimal temperature ranges."
    },
    {
      title: "Evaluate: Assessment and Reflection",
      duration: "15 minutes",
      content: "Distribute exit ticket with three questions: (1) Write the complete photosynthesis equation from memory, (2) Explain why plants appear green (2-sentence minimum), (3) Predict what would happen to photosynthesis rate if all stomata were closed (1-2 sentences). Collect and review common misconceptions: 'Plants breathe in CO2 at night', 'Photosynthesis only happens in leaves'. Provide correction using evidence learned today. Assign homework: Read article 'Artificial Photosynthesis: Creating Fuel from Sunlight', write 200-word reflection on how this technology could impact climate change and food security."
    }
  ]
};

export const MOCK_EXAM_PAPER = {
  title: "Examination: Sample Topic",
  instructions: [
    "Answer all questions in the spaces provided",
    "Show all working for calculation questions",
    "Write clearly and legibly"
  ],
  generalInstructions: "This examination consists of multiple sections. Read each question carefully before answering. You may use a calculator for Section B only.",
  sections: [
    {
      id: 1,
      title: "Section A: Multiple Choice",
      marks: 20,
      duration: "15 minutes",
      questions: [
        {
          id: 1,
          number: 1,
          question: "What is the primary purpose of this topic?",
          type: "multiple_choice",
          marks: 2,
          options: ["Option A: First choice", "Option B: Second choice", "Option C: Third choice", "Option D: Fourth choice"],
          answer: "Option A: First choice"
        },
        {
          id: 2,
          number: 2,
          question: "Which of the following best describes the key concept?",
          type: "multiple_choice" as const,
          marks: 2,
          options: ["Definition A", "Definition B", "Definition C", "Definition D"],
          answer: "Definition B"
        }
      ]
    },
    {
      id: 2,
      title: "Section B: Short Answer",
      marks: 30,
      duration: "20 minutes",
      questions: [
        {
          id: 3,
          number: 1,
          question: "Explain the main concept in your own words.",
          type: "short_answer",
          marks: 5,
          answer: "The main concept involves understanding the fundamental principles..."
        },
        {
          id: 4,
          number: 2,
          question: "Describe two examples of this concept in real life.",
          type: "short_answer",
          marks: 5,
          answer: "Example 1: ... Example 2: ..."
        }
      ]
    },
    {
      id: 3,
      title: "Section C: Essay",
      marks: 50,
      duration: "25 minutes",
      questions: [
        {
          id: 5,
          number: 1,
          question: "Discuss the importance of this topic in modern society.",
          type: "essay",
          marks: 25,
          subQuestions: [
            { id: 1, letter: "a", question: "Define the key terms", marks: 5 },
            { id: 2, letter: "b", question: "Explain the historical context", marks: 5 },
            { id: 3, letter: "c", question: "Analyze the current impact", marks: 10 },
            { id: 4, letter: "d", question: "Predict future developments", marks: 5 }
          ],
          answer: "A comprehensive response should cover..."
        }
      ]
    }
  ],
  totalMarks: 100,
  timeAllowed: "60 minutes",
  materials: ["Calculator", "Ruler", "Pencil"]
};