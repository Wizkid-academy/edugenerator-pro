# EduGen Pro - Educational Content Generator

A comprehensive web application for generating educational content including lesson plans, interactive teaching materials, worksheets, and exam papers. Features multi-language support and file upload capabilities.

## Features

### 📚 Content Types
- **Lesson Plans** - Create structured lesson plans with objectives, activities, and assessments
- **Interactive Teaching Content** - Generate presentations, quizzes, and interactive materials
- **Worksheets** - Create custom worksheets with various question types
- **Exam Papers** - Generate complete exam papers with multiple sections

### 🌐 Multi-Language Support
- Primary language selection
- Additional language checkboxes for multi-language generation
- Generate content in multiple languages simultaneously
- Download individual language files or all at once

### 📄 File Upload
- Upload PDF, Word, images, and screenshots as reference materials
- Drag and drop support
- File type validation
- Easy file management

### ⚙️ Customization Options
- Curriculum selection (CBSE, ICSE, IB, Cambridge, Common Core, etc.)
- Grade/Class level selection (Kindergarten through Grade 12)
- Subject selection (Mathematics, Science, English, etc.)
- Difficulty levels (Easy, Medium, Hard, Mixed)
- Custom question types and distributions

### 💾 Download Options
- Download as PDF (via browser print)
- Download as Word document
- Download as HTML
- Download all language versions at once

## How to Use

### 1. Open the Application
Simply open `edugenerator.html` in your web browser. No server or installation required!

### 2. Configure Settings
In the left sidebar:
- Select your curriculum
- Choose grade level
- Select subject
- Pick primary language
- Check additional languages for multi-language support

### 3. Select Content Type
Click on one of the tabs:
- **Lesson Plan** - For creating lesson plans
- **Interactive Teaching** - For teaching materials
- **Worksheet** - For worksheets
- **Exam Papers** - For exam papers

### 4. Fill in the Details
For each content type, provide:
- Title
- Topic/Subject
- Duration (for lesson plans and exams)
- Number of questions (for worksheets and exams)
- Difficulty level
- Additional instructions

### 5. Upload Reference Files
- Click the upload area or drag and drop files
- Supported formats: PDF, DOCX, DOC, PNG, JPG, JPEG, GIF
- Manage uploaded files with remove option

### 6. Generate Content
Click the "Generate" button and wait for the content to be created.

### 7. Preview and Download
- Preview the generated content
- Switch between language versions using language tabs
- Download in your preferred format

## File Structure

```
edugenerator-pro/
├── edugenerator.html      # Main HTML file
├── edugenerator.css       # Styling
├── edugenerator.js        # JavaScript functionality
└── README.md             # This file
```

## Browser Compatibility

Works on all modern browsers:
- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Features in Detail

### Lesson Plan Generator
Creates comprehensive lesson plans including:
- Learning objectives
- Materials needed
- Lesson structure with timing
- Warm-up, instruction, practice, and closure activities
- Assessment methods
- Differentiation strategies
- Homework assignments

### Interactive Teaching Content Generator
Generates interactive materials with:
- Slide-by-slide content structure
- Learning objectives
- Interactive quiz questions
- Practice activities
- Assessment options
- Teacher notes
- Adaptation suggestions

### Worksheet Generator
Creates custom worksheets featuring:
- Multiple choice questions
- True/False questions
- Fill in the blanks
- Short answer questions
- Matching exercises
- Optional answer key
- Scoring rubric

### Exam Paper Generator
Produces complete exam papers with:
- Multiple sections (MCQ, Short Answer, Long Answer, Essay)
- Configurable question distribution
- Time allocation
- Marking scheme
- Instructions for candidates
- Optional answer key

## Tips for Best Results

1. **Be Specific** - Provide clear titles and topics for better generated content
2. **Use Reference Materials** - Upload relevant files to inform the generation
3. **Set Appropriate Difficulty** - Match difficulty level to your students
4. **Review and Edit** - Always review generated content before use
5. **Multi-Language Benefits** - Generate in multiple languages for diverse classrooms

## Technical Notes

- Client-side only application - no server required
- Generated content is mock data for demonstration purposes
- To connect to actual AI/LLM APIs, modify the `generateContent()` function
- PDF download uses browser print functionality
- Word download exports text format that can be opened in Word

## Customization

To customize the application:
1. Modify `edugenerator.css` to change styling
2. Update `edugenerator.js` to add new features or content types
3. Add new curriculum options in the HTML
4. Modify question templates in the JavaScript

## Future Enhancements

Potential features for future versions:
- Integration with AI/LLM APIs for real content generation
- Rich text editor for generated content
- Template library
- User accounts and saved configurations
- Cloud storage integration
- Advanced formatting options
- Image processing for reference materials

## Support

For issues or suggestions, please refer to the project repository or contact the development team.

## License

This project is provided as-is for educational and demonstration purposes.
