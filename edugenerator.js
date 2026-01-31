let uploadedFiles = {
    'lesson-plan': [],
    'teaching': [],
    'worksheet': [],
    'exam': []
};

let generatedContent = {
    'lesson-plan': {},
    'teaching': {},
    'worksheet': {},
    'exam': {}
};

let currentLanguage = {};

document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing...');
    initTabs();
    initFileUploads();
    initDragAndDrop();
    console.log('Initialization complete');

    if (typeof window.generateContent !== 'function') {
        console.error('generateContent function not accessible globally!');
    }
    if (typeof window.downloadContent !== 'function') {
        console.error('downloadContent function not accessible globally!');
    }
});

function initTabs() {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');

            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));

            btn.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
}

function initFileUploads() {
    const uploads = ['lesson', 'teaching', 'worksheet', 'exam'];

    uploads.forEach(type => {
        const fileInput = document.getElementById(`${type}Files`);
        if (fileInput) {
            fileInput.addEventListener('change', (e) => handleFileSelect(e, type));
        }
    });
}

function initDragAndDrop() {
    const uploads = ['lesson', 'teaching', 'worksheet', 'exam'];

    uploads.forEach(type => {
        const uploadArea = document.getElementById(`${type}FileUpload`);
        if (uploadArea) {
            uploadArea.addEventListener('dragover', (e) => {
                e.preventDefault();
                uploadArea.classList.add('dragover');
            });

            uploadArea.addEventListener('dragleave', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
            });

            uploadArea.addEventListener('drop', (e) => {
                e.preventDefault();
                uploadArea.classList.remove('dragover');
                handleFileDrop(e, type);
            });
        }
    });
}

function handleFileSelect(event, type) {
    const files = Array.from(event.target.files);
    addFiles(type, files);
}

function handleFileDrop(event, type) {
    const files = Array.from(event.dataTransfer.files);
    addFiles(type, files);
}

function addFiles(type, files) {
    const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg', 'image/jpg', 'image/gif'];

    files.forEach(file => {
        if (validTypes.includes(file.type) || file.name.endsWith('.pdf') || file.name.endsWith('.doc') || file.name.endsWith('.docx') || file.name.endsWith('.png') || file.name.endsWith('.jpg') || file.name.endsWith('.jpeg') || file.name.endsWith('.gif')) {
            uploadedFiles[type].push(file);
            showToast(`File "${file.name}" uploaded successfully`, 'success');
        } else {
            showToast(`File "${file.name}" is not supported`, 'error');
        }
    });

    updateFileList(type);
}

function removeFile(type, index) {
    uploadedFiles[type].splice(index, 1);
    updateFileList(type);
    showToast('File removed', 'info');
}

function updateFileList(type) {
    const typeMap = {
        'lesson-plan': 'lesson',
        'teaching': 'teaching',
        'worksheet': 'worksheet',
        'exam': 'exam'
    };
    const mappedType = typeMap[type] || type;
    const fileList = document.getElementById(`${mappedType}FileList`);
    if (!fileList) return;

    if (uploadedFiles[type].length === 0) {
        fileList.innerHTML = '';
        return;
    }

    fileList.innerHTML = uploadedFiles[type].map((file, index) => `
        <div class="file-item">
            <span class="file-name">📄 ${file.name} (${formatFileSize(file.size)})</span>
            <span class="file-remove" onclick="removeFile('${type}', ${index})">✕</span>
        </div>
    `).join('');
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function generateContent(type) {
    console.log('=== GENERATE BUTTON CLICKED ===');
    console.log('Type:', type);
    console.trace();  // This will show the call stack

    try {
        const curriculum = document.getElementById('curriculum');
        const grade = document.getElementById('grade');
        const subject = document.getElementById('subject');
        const primaryLanguage = document.getElementById('primaryLanguage');

        console.log('Elements found:', {
            curriculum: !!curriculum,
            grade: !!grade,
            subject: !!subject,
            primaryLanguage: !!primaryLanguage
        });

        const curriculumVal = curriculum ? curriculum.value : 'N/A';
        const gradeVal = grade ? grade.value : 'N/A';
        const subjectVal = subject ? subject.value : 'N/A';
        const primaryLanguageVal = primaryLanguage ? primaryLanguage.value : 'N/A';

        console.log('Settings:', { curriculumVal, gradeVal, subjectVal, primaryLanguageVal });

        const additionalLanguages = Array.from(document.querySelectorAll('.multi-select input:checked')).map(cb => cb.value);
        console.log('Additional languages:', additionalLanguages);

        const allLanguages = [primaryLanguageVal, ...additionalLanguages];

        let inputTitle, inputTopic;

        switch(type) {
            case 'lesson-plan':
                inputTitle = document.getElementById('lessonTitle') ? document.getElementById('lessonTitle').value : 'Untitled Lesson';
                inputTopic = document.getElementById('lessonTopic') ? document.getElementById('lessonTopic').value : 'General Topic';
                break;
            case 'teaching':
                inputTitle = document.getElementById('teachingTitle') ? document.getElementById('teachingTitle').value : 'Untitled Content';
                inputTopic = document.getElementById('teachingTopic') ? document.getElementById('teachingTopic').value : 'General Topic';
                break;
            case 'worksheet':
                inputTitle = document.getElementById('worksheetTitle') ? document.getElementById('worksheetTitle').value : 'Untitled Worksheet';
                inputTopic = document.getElementById('worksheetTopic') ? document.getElementById('worksheetTopic').value : 'General Topic';
                break;
            case 'exam':
                inputTitle = document.getElementById('examTitle') ? document.getElementById('examTitle').value : 'Untitled Exam';
                inputTopic = document.getElementById('examTopic') ? document.getElementById('examTopic').value : 'General Topic';
                break;
        }

        console.log('Title:', inputTitle, 'Topic:', inputTopic);

        if (!inputTitle || !inputTitle.trim()) {
            showToast('Please enter a title', 'error');
            return;
        }

        const btn = document.querySelector(`#${type} .btn-primary`);
        console.log('Button found:', !!btn);

        if (!btn) {
            console.error('Button not found for type:', type);
            return;
        }

        const btnText = btn.querySelector('.btn-text');
        const btnLoader = btn.querySelector('.btn-loader');

        btn.disabled = true;
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-block';

        showToast('Generating content... please wait', 'info');

        setTimeout(() => {
            console.log('Generating content for languages:', allLanguages);

            generatedContent[type] = {};
            allLanguages.forEach(lang => {
                generatedContent[type][lang] = generateMockContent(type, inputTitle, inputTopic, curriculumVal, gradeVal, subjectVal, lang);
            });

            currentLanguage[type] = primaryLanguageVal;

            displayGeneratedContent(type, primaryLanguageVal);
            createLanguageTabs(type, allLanguages, primaryLanguageVal);

            const outputId = `${type.replace('-', '')}Output`;
            const outputDiv = document.getElementById(outputId);
            if (outputDiv) {
                outputDiv.style.display = 'block';
                outputDiv.scrollIntoView({ behavior: 'smooth' });
            }

            btn.disabled = false;
            btnText.style.display = 'inline';
            btnLoader.style.display = 'none';

            showToast('Content generated successfully!', 'success');
        }, 2000);
    } catch (error) {
        console.error('Error in generateContent:', error);
        console.error('Error stack:', error.stack);
        showToast('Error generating content. Please try again.', 'error');
    }
}

function generateMockContent(type, title, topic, curriculum, grade, subject, language) {
    const languageNames = {
        'english': 'English',
        'spanish': 'Spanish',
        'french': 'French',
        'german': 'German',
        'chinese': 'Chinese',
        'japanese': 'Japanese',
        'korean': 'Korean',
        'arabic': 'Arabic',
        'hindi': 'Hindi',
        'portuguese': 'Portuguese',
        'russian': 'Russian',
        'italian': 'Italian',
        'thai': 'Thai',
        'myanmar': 'Myanmar (Burmese)'
    };

    const langName = languageNames[language] || language;

    switch(type) {
        case 'lesson-plan':
            return generateLessonPlan(title, topic, curriculum, grade, subject, langName, language);
        case 'teaching':
            return generateTeachingContent(title, topic, curriculum, grade, subject, langName, language);
        case 'worksheet':
            return generateWorksheet(title, topic, curriculum, grade, subject, langName, language);
        case 'exam':
            return generateExamPaper(title, topic, curriculum, grade, subject, langName, language);
        default:
            return '';
    }
}

function generateLessonPlan(title, topic, curriculum, grade, subject, langName, language) {
    const duration = document.getElementById('lessonDuration').value || 45;
    const objectives = document.getElementById('lessonObjectives').value || 'Understanding the core concepts';

    return `
LESSON PLAN - ${title.toUpperCase()} (${langName})
${'='.repeat(60)}

GENERAL INFORMATION
-------------------
Title: ${title}
Topic: ${topic}
Curriculum: ${curriculum.toUpperCase()}
Grade Level: ${grade.toUpperCase()}
Subject: ${subject.charAt(0).toUpperCase() + subject.slice(1)}
Duration: ${duration} minutes
Language: ${langName}

LEARNING OBJECTIVES
-------------------
${objectives.split('\n').map(obj => `• ${obj.trim() || 'Students will understand the fundamental concepts'}`).join('\n')}

MATERIALS NEEDED
----------------
• Textbook or reference materials
• Digital presentation slides
• Worksheets and handouts
• Writing materials
• Any uploaded reference files

LESSON STRUCTURE
----------------

1. WARM-UP (5 minutes)
   - Introduction to the topic: ${topic}
   - Engage students with a thought-provoking question
   - Connect previous learning to new concepts

2. DIRECT INSTRUCTION (15 minutes)
   - Present key concepts and definitions
   - Use visual aids and examples
   - Explain the importance of ${topic} in ${subject}

3. GUIDED PRACTICE (10 minutes)
   - Work through examples together
   - Address common misconceptions
   - Encourage questions and discussions

4. INDEPENDENT PRACTICE (10 minutes)
   - Students work individually or in pairs
   - Complete practice problems or activities
   - Apply learned concepts

5. CLOSURE (5 minutes)
   - Review key points
   - Check for understanding
   - Preview next lesson

ASSESSMENT
----------
- Formative assessment during lesson
- Participation in discussions
- Completion of practice activities
- Exit ticket or quick quiz

DIFFERENTIATION
---------------
- Provide additional support for struggling students
- Extension activities for advanced learners
- Visual aids and hands-on materials
- Flexible grouping strategies

HOMEWORK
--------
- Review concepts covered in class
- Complete assigned problems
- Prepare for next lesson

NOTES
-----
- Adjust timing as needed
- Be flexible with student responses
- Encourage active participation
- Document observations for future reference
`;
}

function generateTeachingContent(title, topic, curriculum, grade, subject, langName, language) {
    const contentType = document.getElementById('teachingType').value || 'presentation';

    return `
INTERACTIVE TEACHING CONTENT - ${title.toUpperCase()} (${langName})
${'='.repeat(60)}

CONTENT INFORMATION
-------------------
Title: ${title}
Topic/Theme: ${topic}
Content Type: ${contentType.toUpperCase()}
Curriculum: ${curriculum.toUpperCase()}
Grade Level: ${grade.toUpperCase()}
Subject: ${subject.charAt(0).toUpperCase() + subject.slice(1)}
Language: ${langName}

SLIDE 1: TITLE SLIDE
--------------------
• ${title}
• ${topic}
• Grade ${grade}
• ${subject}

SLIDE 2: LEARNING OBJECTIVES
-----------------------------
• Understand the fundamental concepts of ${topic}
• Identify key components and relationships
• Apply knowledge to solve problems
• Analyze and evaluate information

SLIDE 3: INTRODUCTION
---------------------
• What is ${topic}?
• Why is it important?
• Real-world applications
• Connection to ${subject}

SLIDE 4: KEY CONCEPTS
---------------------
• Definition and explanation
• Important terminology
• Visual representations
• Examples and illustrations

SLIDE 5: INTERACTIVE ELEMENTS
-----------------------------
[Interactive Quiz]
Question 1: What is the main purpose of ${topic}?
A) [Option A]
B) [Option B]
C) [Option C]
D) [Option D]

[Correct Answer: A]

SLIDE 6: IN-DEPTH EXPLORATION
------------------------------
• Detailed analysis
• Step-by-step processes
• Mathematical formulas (if applicable)
• Case studies and examples

SLIDE 7: PRACTICE ACTIVITY
---------------------------
• Group activity instructions
• Individual practice problems
• Collaborative exercises
• Hands-on demonstrations

SLIDE 8: ASSESSMENT
--------------------
• Formative assessment options
• Quick quiz questions
• Discussion prompts
• Reflection activities

SLIDE 9: SUMMARY
----------------
• Key takeaways
• Main points recap
• Connection to future lessons
• Resources for further learning

SLIDE 10: ADDITIONAL RESOURCES
------------------------------
• Recommended readings
• Online resources
• Videos and tutorials
• Practice materials

INTERACTIVE FEATURES
--------------------
• Click-to-reveal answers
• Drag-and-drop activities
• Matching exercises
• Virtual manipulatives
• Audio/video integration
• Progress tracking
• Immediate feedback

TEACHER NOTES
-------------
- Encourage student participation
- Use real-world examples
- Adjust pace based on understanding
- Provide scaffolded support
- Celebrate student successes
- Use formative assessment throughout

ADAPTATIONS
-----------
- Visual supports for visual learners
- Audio descriptions for accessibility
- Text-to-speech capabilities
- Adjustable difficulty levels
- Multiple language support
- Special education accommodations
`;
}

function generateWorksheet(title, topic, curriculum, grade, subject, langName, language) {
    const numQuestions = document.getElementById('worksheetQuestions').value || 20;
    const difficulty = document.getElementById('worksheetDifficulty').value || 'medium';
    const includeAnswerKey = document.getElementById('worksheetAnswerKey').checked;

    return `
WORKSHEET - ${title.toUpperCase()} (${langName})
${'='.repeat(60)}

STUDENT INFORMATION
-------------------
Name: __________________________
Date: __________________________
Grade: ${grade.toUpperCase()}
Subject: ${subject.charAt(0).toUpperCase() + subject.slice(1)}
Topic: ${topic}
Difficulty: ${difficulty.toUpperCase()}

SECTION A: MULTIPLE CHOICE (10 questions)
------------------------------------------
1. What is the primary focus of ${topic}?
   a) [Option A]
   b) [Option B]
   c) [Option C]
   d) [Option D]

2. Which of the following best describes ${topic}?
   a) [Description A]
   b) [Description B]
   c) [Description C]
   d) [Description D]

3-10. [Similar multiple choice questions]

SECTION B: TRUE/FALSE (5 questions)
------------------------------------
1. ${topic} is an important concept in ${subject}.        [ True / False ]
2. [Statement about ${topic}]                             [ True / False ]
3. [Statement about ${topic}]                             [ True / False ]
4. [Statement about ${topic}]                             [ True / False ]
5. [Statement about ${topic}]                             [ True / False ]

SECTION C: FILL IN THE BLANKS (5 questions)
-------------------------------------------
1. The main concept of ${topic} is _________________.
2. ${topic} is important because _________________.
3. One example of ${topic} is _________________.
4. The key components of ${topic} include _________________.
5. ${topic} relates to ${subject} by _________________.

SECTION D: SHORT ANSWER (5 questions)
-------------------------------------
1. Explain the concept of ${topic} in your own words.
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

2. Why is ${topic} important in ${subject}?
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

3. Describe one real-world application of ${topic}.
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

4. How does ${topic} connect to what you've learned before?
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

5. What questions do you still have about ${topic}?
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

SECTION E: MATCHING (5 questions)
---------------------------------
Match the terms in Column A with their definitions in Column B.

Column A                          Column B
______ 1. [Term A]              a) [Definition B]
______ 2. [Term B]              b) [Definition A]
______ 3. [Term C]              c) [Definition C]
______ 4. [Term D]              d) [Definition D]
______ 5. [Term E]              e) [Definition E]

BONUS QUESTION
--------------
Create your own example of ${topic} and explain why it fits the definition.
___________________________________________________________________________
___________________________________________________________________________
___________________________________________________________________________
___________________________________________________________________________

${includeAnswerKey ? `
ANSWER KEY
----------
SECTION A: MULTIPLE CHOICE
1. [Correct answer]
2. [Correct answer]
3-10. [Correct answers]

SECTION B: TRUE/FALSE
1. True
2. [Answer]
3. [Answer]
4. [Answer]
5. [Answer]

SECTION C: FILL IN THE BLANKS
1. [Answer]
2. [Answer]
3. [Answer]
4. [Answer]
5. [Answer]

SECTION D: SHORT ANSWER
(Sample answers provided)

SECTION E: MATCHING
1-b, 2-a, 3-c, 4-d, 5-e

BONUS QUESTION
(Varies by student)
` : ''}

SCORING
-------
Total Questions: ${numQuestions}
Total Points: 100

SECTION A: 10 points (1 point each)
SECTION B: 5 points (1 point each)
SECTION C: 5 points (1 point each)
SECTION D: 25 points (5 points each)
SECTION E: 5 points (1 point each)
BONUS: 5 points
`;
}

function generateExamPaper(title, topic, curriculum, grade, subject, langName, language) {
    const duration = document.getElementById('examDuration').value || 60;
    const totalMarks = document.getElementById('examMarks').value || 100;
    const sectionA = document.getElementById('sectionA').value || 10;
    const sectionB = document.getElementById('sectionB').value || 5;
    const sectionC = document.getElementById('sectionC').value || 3;
    const sectionD = document.getElementById('sectionD').value || 1;
    const difficulty = document.getElementById('examDifficulty').value || 'medium';
    const includeAnswerKey = document.getElementById('examAnswerKey').checked;

    return `
EXAMINATION - ${title.toUpperCase()} (${langName})
${'='.repeat(60)}

EXAMINATION DETAILS
-------------------
School Name: ______________________________
Student Name: ______________________________
Class/Grade: ${grade.toUpperCase()}
Subject: ${subject.charAt(0).toUpperCase() + subject.slice(1)}
Topic: ${topic}
Curriculum: ${curriculum.toUpperCase()}
Date: ______________________________
Time: ${duration} minutes
Total Marks: ${totalMarks}

INSTRUCTIONS FOR CANDIDATES
---------------------------
1. Read all questions carefully before answering
2. Write your answers clearly and legibly
3. Manage your time wisely
4. Show all working where necessary
5. Check your answers before submitting
6. All questions are compulsory

SECTION A: MULTIPLE CHOICE QUESTIONS (${sectionA} × 2 marks = ${sectionA * 2} marks)
----------------------------------------------------------------
Choose the correct option for each question.

1. Which of the following best describes ${topic}?
   a) [Option A]
   b) [Option B]
   c) [Option C]
   d) [Option D]

2. What is the primary purpose of ${topic} in ${subject}?
   a) [Option A]
   b) [Option B]
   c) [Option C]
   d) [Option D]

3-${sectionA}. [Additional multiple choice questions]

SECTION B: SHORT ANSWER QUESTIONS (${sectionB} × 6 marks = ${sectionB * 6} marks)
----------------------------------------------------------
Answer briefly in 2-3 sentences.

1. Define ${topic} and give one example.
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

2. Explain why ${topic} is important.
   _____________________________________________________________
   _____________________________________________________________
   _____________________________________________________________

3-${sectionB}. [Additional short answer questions]

SECTION C: LONG ANSWER QUESTIONS (${sectionC} × 10 marks = ${sectionC * 10} marks)
---------------------------------------------------------
Answer in detail with examples.

1. Describe the concept of ${topic} in detail. Include:
   - Definition
   - Key components
   - Examples
   - Applications in ${subject}

   [Provide detailed answer]

2. Compare and contrast ${topic} with related concepts. Explain their similarities and differences with examples.

   [Provide detailed answer]

3-${sectionC}. [Additional long answer questions]

SECTION D: ESSAY QUESTION (${sectionD} × 20 marks = ${sectionD * 20} marks)
----------------------------------------------------------
Write a comprehensive essay on the following topic.

${sectionD}. "The importance and applications of ${topic} in ${subject}"

Your essay should include:
- Introduction with thesis statement
- Body paragraphs with supporting arguments
- Examples and evidence
- Conclusion
- Proper structure and organization

[Write essay here]

${includeAnswerKey ? `
ANSWER KEY
----------
SECTION A: MULTIPLE CHOICE
1. [Correct answer]
2. [Correct answer]
3-${sectionA}. [Correct answers]

SECTION B: SHORT ANSWER
(Suggested answers provided for teacher reference)

SECTION C: LONG ANSWER
(Key points and marking criteria)

SECTION D: ESSAY
(Marking criteria and rubric)
- Content and knowledge: 8 marks
- Organization and structure: 6 marks
- Language and expression: 4 marks
- Examples and evidence: 2 marks
` : ''}

MARKING SCHEME
--------------
Section A: ${sectionA * 2} marks
Section B: ${sectionB * 6} marks
Section C: ${sectionC * 10} marks
Section D: ${sectionD * 20} marks
Total: ${totalMarks} marks

CERTIFICATION
-------------
Examiner's Signature: ______________________________
Date: ______________________________

*All the best!*
`;
}

function displayGeneratedContent(type, language) {
    const typeMap = {
        'lesson-plan': 'lessonPlan',
        'teaching': 'teaching',
        'worksheet': 'worksheet',
        'exam': 'exam'
    };
    const mappedType = typeMap[type] || type;
    const contentDiv = document.getElementById(`${mappedType}Content`);

    if (!contentDiv) {
        console.error(`Content div not found: ${mappedType}Content`);
        return;
    }

    if (!generatedContent[type] || !generatedContent[type][language]) {
        console.error(`No content found for type: ${type}, language: ${language}`);
        contentDiv.innerHTML = '<p style="color: red; padding: 20px;">Error: No content generated. Please try again.</p>';
        return;
    }

    contentDiv.innerHTML = `<pre style="white-space: pre-wrap; word-wrap: break-word; font-family: 'Courier New', monospace; line-height: 1.6;">${escapeHtml(generatedContent[type][language])}</pre>`;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function createLanguageTabs(type, languages, activeLang) {
    const typeMap = {
        'lesson-plan': 'lessonPlan',
        'teaching': 'teaching',
        'worksheet': 'worksheet',
        'exam': 'exam'
    };
    const mappedType = typeMap[type] || type;
    const tabsDiv = document.getElementById(`${mappedType}LangTabs`);
    if (!tabsDiv) return;

    const languageNames = {
        'english': 'English',
        'spanish': 'Spanish',
        'french': 'French',
        'german': 'German',
        'chinese': 'Chinese',
        'japanese': 'Japanese',
        'korean': 'Korean',
        'arabic': 'Arabic',
        'hindi': 'Hindi',
        'portuguese': 'Portuguese',
        'russian': 'Russian',
        'italian': 'Italian',
        'thai': 'Thai',
        'myanmar': 'Myanmar (Burmese)'
    };

    tabsDiv.innerHTML = languages.map(lang => `
        <button class="lang-tab ${lang === activeLang ? 'active' : ''}"
                onclick="switchLanguage('${type}', '${lang}')">
            ${languageNames[lang] || lang}
        </button>
    `).join('');
}

function switchLanguage(type, language) {
    currentLanguage[type] = language;
    displayGeneratedContent(type, language);

    const typeMap = {
        'lesson-plan': 'lessonPlan',
        'teaching': 'teaching',
        'worksheet': 'worksheet',
        'exam': 'exam'
    };
    const mappedType = typeMap[type] || type;
    const tabs = document.querySelectorAll(`#${mappedType}LangTabs .lang-tab`);

    const languageNames = {
        'english': 'English',
        'spanish': 'Spanish',
        'french': 'French',
        'german': 'German',
        'chinese': 'Chinese',
        'japanese': 'Japanese',
        'korean': 'Korean',
        'arabic': 'Arabic',
        'hindi': 'Hindi',
        'portuguese': 'Portuguese',
        'russian': 'Russian',
        'italian': 'Italian',
        'thai': 'Thai',
        'myanmar': 'Myanmar (Burmese)'
    };

    tabs.forEach(tab => {
        tab.classList.remove('active');
        if (tab.textContent.trim() === languageNames[language]) {
            tab.classList.add('active');
        }
    });
}

function downloadContent(type, format) {
    if (!currentLanguage[type]) {
        showToast('Please generate content first', 'error');
        return;
    }

    const language = currentLanguage[type];
    const content = generatedContent[type][language];

    if (!content) {
        console.error('No content available for download', { type, language });
        showToast('No content to download. Please generate content first.', 'error');
        return;
    }

    let filename, blob;

    switch(format) {
        case 'pdf':
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
            showToast(`Note: For PDF download, use browser print function (Ctrl+P) and save as PDF`, 'info');
            break;

        case 'word':
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
            showToast(`Note: For Word download, open text file in Microsoft Word`, 'info');
            break;

        case 'html':
            filename = `${type}-${language}-${Date.now()}.html`;
            const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Generated Content</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
        pre { white-space: pre-wrap; word-wrap: break-word; font-family: 'Courier New', monospace; }
    </style>
</head>
<body>
    <pre>${escapeHtml(content)}</pre>
</body>
</html>`;
            blob = new Blob([htmlContent], { type: 'text/html' });
            break;

        case 'all':
            downloadAllLanguages(type);
            return;

        default:
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
    }

    try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('File downloaded successfully!', 'success');
    } catch (error) {
        console.error('Download error:', error);
        showToast('Error downloading file. Please try again.', 'error');
    }
}

    let filename, blob;

    switch(format) {
        case 'pdf':
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
            showToast(`Note: For PDF download, use browser print function (Ctrl+P) and save as PDF`, 'info');
            break;

        case 'word':
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
            showToast(`Note: For Word download, open the text file in Microsoft Word`, 'info');
            break;

        case 'html':
            filename = `${type}-${language}-${Date.now()}.html`;
            const htmlContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Generated Content</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
        pre { white-space: pre-wrap; word-wrap: break-word; }
    </style>
</head>
<body>
    <pre>${content}</pre>
</body>
</html>`;
            blob = new Blob([htmlContent], { type: 'text/html' });
            break;

        case 'all':
            downloadAllLanguages(type);
            return;

        default:
            filename = `${type}-${language}-${Date.now()}.txt`;
            blob = new Blob([content], { type: 'text/plain' });
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast('File downloaded successfully!', 'success');
}

function downloadAllLanguages(type) {
    const languages = Object.keys(generatedContent[type]);
    const zipFiles = [];

    languages.forEach(language => {
        const content = generatedContent[type][language];
        const filename = `${type}-${language}.txt`;
        zipFiles.push({ filename, content });
    });

    zipFiles.forEach(file => {
        const blob = new Blob([file.content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });

    showToast(`Downloaded ${languages.length} language files`, 'success');
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 3000);
}

// Explicitly expose functions to window object
window.generateContent = generateContent;
window.downloadContent = downloadContent;
window.switchLanguage = switchLanguage;
window.removeFile = removeFile;

// DOMContentLoaded event listener
document.addEventListener('DOMContentLoaded', function() {
    console.log('=== DOM LOADED ===');
    console.log('Functions available:', {
        generateContent: typeof window.generateContent,
        downloadContent: typeof window.downloadContent,
        switchLanguage: typeof window.switchLanguage
    });

    initTabs();
    initFileUploads();
    initDragAndDrop();

    console.log('=== INITIALIZATION COMPLETE ===');
});

// Test function accessible globally
window.testGenerate = function() {
    console.log('Test function called directly!');
    console.log('generateContent exists:', typeof window.generateContent);
    alert('Test function working! generateContent is ' + (typeof window.generateContent));
};
