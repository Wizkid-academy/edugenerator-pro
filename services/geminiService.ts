
import { GoogleGenAI, GenerateContentResponse, Type } from "@google/genai";
import { GenerationConfig } from "../types";

// NOTE: In a real deployment, this comes from process.env.API_KEY
const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("NO_API_KEY");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateLessonContent = async (config: GenerationConfig, contextFiles: string[], refinementPrompt?: string, previousContent?: any): Promise<string> => {
  try {
    const ai = getAIClient();

    let sectionStructureInstructions = "";
    if (config.lessonPlanFormat?.includes("5E")) {
      sectionStructureInstructions = "You MUST structure the 'sections' array with exactly 5 items with these exact titles: '1. Engage', '2. Explore', '3. Explain', '4. Elaborate', '5. Evaluate'.";
    } else if (config.lessonPlanFormat?.includes("Traditional")) {
      sectionStructureInstructions = "You MUST structure the 'sections' array with titles: 'Introduction', 'Direct Instruction', 'Guided Practice', 'Independent Practice', 'Closure'.";
    }

    let prompt = `
      Act as a master teacher with 20+ years of experience. Create a COMPREHENSIVE, DETAILED lesson plan with specific, actionable content for each section.

      **Configuration**:
      - Subject: ${config.subject}
      - Grade: ${config.grade}
      - Topic: ${config.topic}
      - Duration: ${config.duration} minutes
      - Language: ${config.language}
      - Curriculum Standard: ${config.curriculum || 'General'}
      - Format: ${config.lessonPlanFormat}

      **CRITICAL: Each section content MUST be 150-250 words minimum with specific, actionable instructions**

      **Output Requirements - MUST BE DETAILED**:

      1. **Objectives (minimum 4)**:
         - Must be specific, measurable, observable
         - Include cognitive verbs (analyze, evaluate, create, apply)
         - Cover knowledge, skills, and attitudes
         - Each objective should be a complete sentence

      2. **Materials (minimum 8 items)**:
         - List all physical materials needed
         - Include technology requirements
         - Specify quantities where relevant
         - Organize by categories (teacher materials, student materials)

      3. **Standards Table (minimum 3 standards)**:
         - Provide REAL curriculum-specific codes
         - For Thai: Thai Ministry codes (e.g., ก.1.1, ค.1.1)
         - For International: CCSS, NGSS, IB MYP criteria
         - Include full standard description
         - Connect to specific lesson objectives

      4. **Procedure Sections - EACH MUST HAVE**:
         - **Detailed step-by-step instructions** (not just "discuss" but "Students will discuss in pairs for 5 minutes about X, then share with class")
         - **Specific teacher actions and questions** to ask
         - **Expected student responses**
         - **Time breakdown** for each activity within the section
         - **Clear transitions** between activities
         - **Assessment checkpoints** embedded throughout
         - **Specific examples** to use during instruction

      5. **Differentiation - Detailed Strategies for Each Group**:
         - **Advanced (Red)**: Specific extension activities, deeper questions, independent projects, leadership roles
         - **Normal (Green)**: Core activities with appropriate scaffolding, standard support
         - **Support (Purple)**: Simplified versions, visual aids, sentence frames, peer assistance, pre-teaching vocabulary

      **Procedure Content Requirements**:
      - Engage: 3-4 detailed activities with hooks, questions, warm-up exercises
      - Explore: Hands-on activities, investigations, group work with specific instructions
      - Explain: Direct instruction with examples, think-aloud procedures, guided practice
      - Elaborate: Application activities, real-world connections, extension tasks
      - Evaluate: Multiple assessment methods, rubric criteria, exit tickets
    `;

    if (contextFiles.length > 0) {
      prompt += `\n\nIncorporate the following uploaded content context: ${contextFiles.join('\n').substring(0, 1000)}...`;
    }

    // Handle Refinement
    if (refinementPrompt && previousContent) {
      prompt += `\n\n*** REVISION REQUEST ***
        The user wants to modify the existing lesson plan.
        Original Content (JSON): ${JSON.stringify(previousContent)}
        
        USER REQUEST: "${refinementPrompt}"
        
        Regenerate the FULL JSON with these changes applied. Maintain the structure.`;
    } else if (config.additionalPrompt) {
      prompt += `\nAdditional User Instructions: ${config.additionalPrompt}`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } },
            standardsTable: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  code: { type: Type.STRING },
                  description: { type: Type.STRING }
                },
                required: ["code", "description"]
              }
            },
            differentiation: {
              type: Type.OBJECT,
              properties: {
                advanced_red: { type: Type.STRING },
                normal_green: { type: Type.STRING },
                support_purple: { type: Type.STRING }
              },
              required: ["advanced_red", "normal_green", "support_purple"]
            },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  duration: { type: Type.STRING },
                  content: { type: Type.STRING }
                },
                required: ["title", "duration", "content"]
              }
            }
          },
          required: ["title", "objectives", "materials", "sections", "differentiation"]
        }
      }
    });

    return response.text || "{}";

  } catch (error: any) {
    if (error.message === "NO_API_KEY") {
      console.warn("No API Key found, utilizing mock generator.");
      throw error;
    }
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate content via Gemini.");
  }
};

export const generateWorksheetContent = async (config: GenerationConfig, contextFiles: string[] = [], refinementPrompt?: string, previousContent?: any): Promise<string> => {
  try {
    const ai = getAIClient();
    const languages = config.targetLanguages && config.targetLanguages.length > 0
      ? config.targetLanguages.join(", ")
      : config.language;

    let prompt = `
      Act as an expert educator. Create a COMPREHENSIVE, DETAILED worksheet with high-quality, content-rich questions.

      **Worksheet Details**:
      - Subject: ${config.subject}
      - Grade: ${config.grade}
      - Topic: ${config.topic}
      - Languages: ${languages}

      **CRITICAL: ALL questions must be detailed and content-specific**

      **Question Requirements**:

      **Multiple Choice Questions (minimum 5)**:
      - Each must have 4 distinct options
      - Options should be plausible but only one clearly correct
      - Include specific content, not general statements
      - Example: "What is the primary function of mitochondria in a cell?" with 4 detailed biological functions as options

      **Short Answer Questions (minimum 5)**:
      - Require specific knowledge, not opinions
      - Questions should have clear, specific answers (1-3 sentences)
      - Include context in questions
      - Cover different cognitive levels (recall, explain, compare, analyze)
      - Each question should be 15-25 words minimum

      **Fill-in-the-Blank Questions (minimum 5)**:
      - Provide clear, meaningful context sentence
      - Blanks should be for key terms, not random words
      - Context sentence must be 15-30 words
      - Include word bank at bottom if helpful
      - Ensure blanks are unique and test different concepts

      **Additional Content**:
      - Include a matching section if relevant (minimum 5 pairs)
      - Add a "Bonus Question" for advanced students
      - Include specific examples, scenarios, or case studies
      - Add visual descriptions where applicable
      - Include real-world applications in questions
      - Questions should progress from basic recall to higher-order thinking

      **Content Quality**:
      - Questions must be age-appropriate and engaging
      - Use specific vocabulary from the topic
      - Include numbers, dates, or data where relevant
      - Avoid yes/no questions (use "why" or "how" instead)
      - Each question should test a different sub-topic or concept
      - Total worksheet should cover the topic comprehensively
    `;

    if (refinementPrompt && previousContent) {
      prompt += `\n\n*** REVISION REQUEST ***
        Modify the existing worksheet based on this request: "${refinementPrompt}"
        Original JSON: ${JSON.stringify(previousContent)}
        Regenerate the full JSON structure.`;
    } else if (config.additionalPrompt) {
      prompt += `\nAdditional Instructions: ${config.additionalPrompt}`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  question: { type: Type.STRING },
                  type: {
                    type: Type.STRING,
                    enum: ["multiple_choice", "short_answer", "fill_blank"]
                  },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  answer: { type: Type.STRING }
                },
                required: ["id", "question", "type", "answer"]
              }
            }
          },
          required: ["title", "questions"]
        }
      }
    });

    return response.text || "{}";

  } catch (error: any) {
    if (error.message === "NO_API_KEY") throw error;
    throw error;
  }
};

export const generateGameCode = async (config: GenerationConfig, contextFiles: string[] = [], refinementPrompt?: string, previousContent?: any): Promise<string> => {
  try {
    const ai = getAIClient();
    const languages = config.targetLanguages?.join(", ") || config.language;

    let prompt = `
       Act as an expert game developer and educator. Create a COMPREHENSIVE, FULLY-FUNCTIONAL interactive educational game.

       **Game Specifications**:
       - Subject: ${config.subject}
       - Topic: ${config.topic}
       - Target Grade: ${config.grade}
       - Languages: ${languages}

       **CRITICAL: Game must be complete, playable, and engaging**

       **Required Game Features**:

       1. **Complete Game Mechanics**:
          - Clear objective and win/lose conditions
          - Score tracking system with visible display
          - Timer (optional but recommended)
          - Multiple levels or rounds (minimum 3)
          - Progressive difficulty (questions get harder)
          - Immediate feedback on every action

       2. **Detailed Question Content**:
          - Minimum 15 unique questions related to ${config.topic}
          - Each question must be specific and detailed
          - Include facts, definitions, examples from the topic
          - Questions should test different cognitive levels
          - Add interesting facts or explanations in feedback

       3. **Game Types (Choose ONE and make it comprehensive)**:

          **Quiz Game**: 20+ questions with point system, lives, power-ups
          **Matching Game**: 15+ pairs with detailed content, timer, shuffle feature
          **Memory Card Game**: 20+ cards with terms and definitions, flip animations
          **Sorting Game**: 20+ items to categorize, detailed categories, hints
          **Word Scramble**: 20+ words from topic, hints, letter reveal
          **Drag-and-Drop**: 15+ items, detailed content, validation feedback

       4. **User Interface Requirements**:
          - Professional, modern design with Tailwind CSS
          - Responsive layout (works on mobile and desktop)
          - Clear instructions before game starts
          - Visual feedback (correct/incorrect animations, sounds if possible)
          - Pause/resume functionality
          - Restart game button
          - View results/score summary at end

       5. **Educational Content**:
          - Include detailed explanations when showing correct/incorrect answers
          - Provide "Learn More" information after answering
          - Add fun facts or interesting tidbits
          - Include real-world applications
          - Use specific terminology from ${config.subject}

       6. **Technical Requirements**:
          - Complete HTML5/JavaScript (no external game libraries)
          - Use Tailwind CSS for styling
          - Include all CSS and JS inline
          - Ensure all functionality works without errors
          - Add error handling
          - Include comments for educational purposes

       **Game Flow**:
       1. Welcome screen with instructions
       2. Level/round selection or automatic progression
       3. Gameplay with detailed questions/tasks
       4. Score/lives display updating in real-time
       5. End game summary with detailed results
       6. Option to play again or review questions

       **Output Quality**:
       - Game must be immediately playable
       - All content must be specific to ${config.topic}
       - Include minimum 15-20 detailed questions
       - Each question should have context, not just simple recall
       - Add educational value through explanations and facts
      `;

    if (refinementPrompt && previousContent) {
      prompt += `\n\n*** REVISION REQUEST ***
        Modify the existing game code based on this request: "${refinementPrompt}"
        Refine the code to implement this change while keeping the rest working.`;
      // Note: We don't inject the full previous HTML string into the prompt as it consumes too many tokens usually, 
      // but we assume the model knows the context or we send a description. 
      // For better accuracy, passing the previous HTML structure helps if it's small.
      if (previousContent && typeof previousContent === 'string' && previousContent.length < 15000) {
        prompt += `\nOriginal HTML: ${previousContent}`;
      }
    } else if (config.additionalPrompt) {
      prompt += `\nAdditional: ${config.additionalPrompt}`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            html: { type: Type.STRING }
          },
          required: ["html"]
        }
      }
    });
    return response.text || "{}";
  } catch (error: any) {
    if (error.message === "NO_API_KEY") throw error;
    throw error;
  }
}

export const generateWebsiteContent = async (config: GenerationConfig, contextFiles: string[] = [], refinementPrompt?: string, previousContent?: any): Promise<string> => {
  try {
    const ai = getAIClient();
    const languages = config.targetLanguages?.join(", ") || "English";
    const activityType = config.interactiveElementType || 'Quiz';

    let prompt = `
      Act as a master educator and expert web developer. Create a COMPREHENSIVE, CONTENT-RICH educational website with DETAILED educational material.

      **Website Specifications**:
      - Topic: ${config.topic} (${config.subject})
      - Grade: ${config.grade}
      - Languages: ${languages}
      - Interactive Element: ${activityType}

      **CRITICAL: Every section must contain substantive, detailed educational content**

      **CONTENT REQUIREMENTS - Each section must be DETAILED**:

      **1. Engage Section (Minimum 200 words)**:
         - Compelling hook or story introduction related to ${config.topic}
         - 3-4 thought-provoking questions to activate prior knowledge
         - Real-world connection or surprising fact about topic
         - Interactive element: poll, vote, or quick activity
         - Specific vocabulary preview (5-8 key terms)
         - Image/diagram description with educational captions
         - Audio button for text-to-speech of main content

      **2. Explore Section (Minimum 300 words)**:
         - Hands-on interactive simulation or visualization
         - Step-by-step guided investigation
         - 5+ data points, examples, or scenarios to explore
         - Compare/contrast activities with clear instructions
         - Data collection prompts (what to observe, measure, record)
         - Interactive elements: sliders, drag-drop, clickable diagrams
         - Specific questions to guide exploration (what do you notice? what patterns?)
         - Bilingual content support for all languages selected

      **3. Explain Section (Minimum 400 words)**:
         - 5-7 detailed definitions with examples
         - Key concepts explained with multiple representations:
           * Written explanations
           * Visual diagrams with labels
           * Concrete examples
           * Analogies or metaphors
         - Mathematical formulas or scientific principles (if applicable)
         - Step-by-step processes or procedures
         - Common misconceptions addressed
         - Interactive elements: expandable definitions, hover explanations
         - Bilingual glossary of 15+ terms
         - Real-world applications (3-5 specific examples)

      **4. Elaborate Section - GAME (Fully Functional)**:
         - Complete, playable game related to ${config.topic}
         - Type: ${activityType}
         - Minimum 15-20 questions/tasks
         - Each question must be content-specific, not generic
         - Include hints, explanations, and feedback
         - Score tracking and progress display
         - Multiple difficulty levels
         - Visual feedback and animations
         - Instructions and "How to Play" section
         - Game must test knowledge from Explain section

      **5. Evaluate Section - Assessment**:
         - 10-15 assessment questions covering all concepts
         - Multiple question types: MCQ, short answer, matching, essay
         - Immediate feedback with explanations
         - Score calculation and display
         - Differentiated questions:
           * Recall questions (20%)
           * Application questions (40%)
           * Analysis/evaluation questions (40%)
         - Review section summarizing key points

      **6. Additional Content Requirements**:
         - Resources section with 5+ extension links or references
         - Vocabulary list with 20+ terms and definitions
         - Fun facts section (5+ interesting tidbits)
         - Careers/jobs section related to topic
         - Historical context or timeline (if relevant)

      **7. Printable Worksheet (Detailed)**:
         - Professional A4 layout with header
         - 10-15 diverse questions
         - Word bank if applicable
         - Diagram/drawing space with labels
         - Critical thinking question
         - Real-world application problem
         - Answer key section (separate page)

      **8. ILLUSTRATIONS AND VISUAL AIDS (CRITICAL)**:
         - Include SVG illustrations/diagrams in EVERY section
         - Create detailed, labeled diagrams explaining key concepts
         - Use inline SVG code (not external images) for:
           * Concept maps showing relationships
           * Process flowcharts with steps and arrows
           * Labeled diagrams of structures/components
           * Data visualization (bar charts, pie charts, line graphs)
           * Comparison tables with visual elements
           * Before/after illustrations
           * Step-by-step visual guides
         - Each SVG must have:
           * Clear labels and annotations
           * Educational colors (not just decorative)
           * Alt text descriptions for accessibility
           * Minimum 200x150 pixels size
         - Include at least 5-8 different SVG illustrations throughout
         - Make diagrams interactive where possible (hover effects, clickable parts)

      **9. Technical Requirements**:
         - Complete HTML5 with Tailwind CSS
         - All CSS/JS inline (single file)
         - Smooth tab switching with transitions
         - Language toggle for all content sections
         - Text-to-speech for major content blocks
         - Responsive design (mobile-friendly)
         - Professional color scheme and typography
         - Print-optimized worksheet styling
         - All SVG illustrations must be inline (embedded in HTML)

      **Content Quality Standards**:
         - All text must be specific to ${config.topic}
         - No generic placeholders or vague instructions
         - Use subject-specific terminology appropriately
         - Include numbers, dates, facts, and data
         - Age-appropriate language and complexity
         - Engaging and interactive throughout
         - Educational value in every interaction

      **Output**: Return complete, functional HTML with all content sections filled with DETAILED, SUBSTANTIVE educational material.
    `;

    if (refinementPrompt) {
      prompt += `\n\n*** REVISION REQUEST ***
        The user wants to change the generated website.
        Request: "${refinementPrompt}"
        
        Regenerate the entire HTML file, implementing these changes while keeping the core functionality intact.`;
    } else if (config.additionalPrompt) {
      prompt += `\nAdditional Instructions: ${config.additionalPrompt}`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            html: { type: Type.STRING }
          },
          required: ["html"]
        }
      }
    });

    return response.text || "{}";

  } catch (error: any) {
    if (error.message === "NO_API_KEY") throw error;
    throw error;
  }
};
export const generateExamPaperContent = async (config: GenerationConfig, contextFiles: string[] = [], refinementPrompt?: string, previousContent?: any): Promise<string> => {
  try {
    const ai = getAIClient();
    const languages = config.targetLanguages && config.targetLanguages.length > 0
      ? config.targetLanguages.join(", ")
      : config.language;

    const examFormat = config.examFormat || 'Mixed Format (MCQ + Short Answer + Essay)';
    const questionTypes = config.examQuestionTypes?.join(', ') || 'Multiple Choice, Short Answer, Essay';
    const difficulty = config.examDifficulty || 'Medium';
    const totalMarks = config.totalMarks || 100;

    let prompt = `
      Act as a master examination board developer with 20+ years of experience. Create a COMPREHENSIVE, DETAILED examination paper with substantive, content-rich questions.

      **Examination Specifications**:
      - Subject: ${config.subject}
      - Grade: ${config.grade}
      - Topic: ${config.topic}
      - Language(s): ${languages}
      - Duration: ${config.duration} minutes
      - Total Marks: ${totalMarks}
      - Difficulty Level: ${difficulty}
      - Exam Format: ${examFormat}
      - Question Types: ${questionTypes}

      **CRITICAL: Every question must be DETALED and SUBSTANTIVE**

      **DETAILED REQUIREMENTS**:

      **1. General Instructions (Minimum 150 words)**:
         - Clear, specific exam procedures
         - Time management guidance
         - Equipment/materials allowed (calculators, formula sheets, etc.)
         - Answer format expectations (complete sentences, show working, etc.)
         - Academic integrity expectations
         - 5+ specific exam rules (no talking, electronic devices, etc.)
         - Contact information for questions

      **2. Exam Sections - EACH MUST BE DETAILED**:

      **Section A: Multiple Choice (Minimum 10 questions)**:
         - Each question must be 20-40 words with specific context
         - Include scenarios, examples, or case studies
         - 4 plausible options with only one clearly correct
         - Questions should test understanding, not recall
         - Cover different sub-topics within ${config.topic}
         - Each option should be a complete, meaningful sentence
         - Example context: "In a study of photosynthesis conducted under varying light conditions, which of the following best explains why..."

      **Section B: Short Answer (Minimum 8 questions)**:
         - Each question 25-50 words with context
         - Require specific knowledge, not opinions
         - Include specific numbers, dates, data where relevant
         - Questions should be analytical or application-based
         - Example: "Explain how the cell membrane regulates the movement of substances in and out of the cell, providing two specific mechanisms and their functions."

      **Section C: Essay Questions (Minimum 2 questions)**:
         - Each essay must have 4 sub-questions (a, b, c, d) with marks
         - Sub-questions should progress from recall to analysis
         - Each sub-question 20-40 words
         - Provide context or scenario to analyze
         - Require evidence, examples, or reasoning
         - Example: "A local factory has been releasing pollutants into a nearby river. Discuss the environmental impact, considering:" with sub-questions for water quality, ecosystem effects, human health, and mitigation strategies.

      **3. Question Quality Standards**:

      **Multiple Choice Questions**:
         - Minimum 10 questions
         - 20-40 words per question with detailed scenarios
         - Include specific vocabulary from ${config.subject}
         - Test different cognitive levels (recall, application, analysis)
         - Provide distractors that are plausible but incorrect

      **Short Answer Questions**:
         - Minimum 8 questions
         - 25-50 words per question with clear context
         - Require specific, factual responses
         - Include "why" or "how" questions for deeper thinking
         - Avoid yes/no questions

      **Essay Questions**:
         - Minimum 2 questions with detailed scenarios
         - Each has 4 sub-questions (a, b, c, d) with marks
         - Progress from knowledge to evaluation/creation
         - Include real-world applications or case studies
         - Require evidence, examples, and reasoning

      **True/False Questions (if included)**:
         - Minimum 10 questions
         - Statements 15-30 words with specific content
         - Test understanding of common misconceptions
         - Include facts, data, or specific examples

      **Fill-in-the-Blank Questions (if included)**:
         - Minimum 10 questions
         - Context sentences 20-40 words
         - Blanks for key terms, not random words
         - Provide word bank if needed

      **Matching Questions (if included)**:
         - Minimum 10 pairs
         - Both terms and definitions detailed
         - Test understanding of relationships

      **4. Detailed Content Requirements**:
         - Use specific numbers, dates, names, data
         - Include real-world examples and applications
         - Add diagrams, graphs, or data tables where relevant
         - Provide context for all questions
         - Avoid generic or vague prompts
         - Include subject-specific terminology appropriately
         - Questions should be age-appropriate but challenging

      **5. Answer Key Requirements**:
         - Provide detailed answers for all questions
         - For MCQ: Identify correct answer and explain why
         - For Short Answer: Provide model answer with key points
         - For Essay: Provide detailed rubric or marking guide
         - Include marking scheme with point allocation

      **6. Additional Content**:
         - Include 3-5 data interpretation questions with tables/graphs
         - Add 2-3 scenario-based questions
         - Include 1 critical thinking or synthesis question
         - Provide glossary of key terms (optional)

      **7. ILLUSTRATIONS AND VISUAL AIDS (CRITICAL)**:
         - Include SVG diagrams and illustrations to help students understand
         - Create inline SVG graphics for:
           * Labeled diagrams in science/biology questions (cell structures, processes, etc.)
           * Graphs and charts for data interpretation questions
           * Geometric shapes and figures for math questions
           * Process flowcharts showing steps or sequences
           * Maps or geographical diagrams if relevant
           * Comparison diagrams showing differences/similarities
         - Each SVG illustration must have:
           * Clear labels and annotations in the selected language
           * Educational colors (distinct, readable)
           * Proper sizing (minimum 250x200 pixels)
           * Descriptive alt text for accessibility
         - Include at least 3-5 different SVG illustrations in the exam
         - Place illustrations next to relevant questions for context
         - For diagram-based questions, include "Refer to the diagram above" instructions

      **Question Distribution**:
         - Total questions: 25-35 questions
         - Progressive difficulty (easier to harder)
         - Cover entire ${config.topic} comprehensively
         - Balance between recall, application, and analysis
      `;

    if (contextFiles.length > 0) {
      prompt += `\n\n**REFERENCE MATERIALS**:\n${contextFiles.join('\n')}`;
    }

    if (refinementPrompt && previousContent) {
      prompt += `\n\n*** REVISION ***\nRequest: "${refinementPrompt}"\nOriginal: ${JSON.stringify(previousContent)}`;
    } else if (config.additionalPrompt) {
      prompt += `\n\n**ADDITIONAL**:\n${config.additionalPrompt}`;
    }

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            instructions: { type: Type.ARRAY, items: { type: Type.STRING } },
            generalInstructions: { type: Type.STRING },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  title: { type: Type.STRING },
                  marks: { type: Type.INTEGER },
                  duration: { type: Type.STRING },
                  questions: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        id: { type: Type.INTEGER },
                        number: { type: Type.INTEGER },
                        question: { type: Type.STRING },
                        type: { type: Type.STRING, enum: ["multiple_choice", "short_answer", "essay", "true_false", "fill_blank", "matching"] },
                        marks: { type: Type.INTEGER },
                        options: { type: Type.ARRAY, items: { type: Type.STRING } },
                        answer: { type: Type.STRING },
                        illustration: { type: Type.STRING },
                        subQuestions: {
                          type: Type.ARRAY,
                          items: {
                            type: Type.OBJECT,
                            properties: {
                              id: { type: Type.INTEGER },
                              letter: { type: Type.STRING },
                              question: { type: Type.STRING },
                              marks: { type: Type.INTEGER }
                            },
                            required: ["id", "letter", "question", "marks"]
                          }
                        }
                      },
                      required: ["id", "number", "question", "type", "marks"]
                    }
                  }
                },
                required: ["id", "title", "marks", "duration", "questions"]
              }
            },
            totalMarks: { type: Type.INTEGER },
            timeAllowed: { type: Type.STRING },
            materials: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["title", "instructions", "generalInstructions", "sections", "totalMarks", "timeAllowed"]
        }
      }
    });

    return response.text || "{}";

  } catch (error: any) {
    if (error.message === "NO_API_KEY") throw error;
    throw error;
  }
};
