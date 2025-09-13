import OpenAI from 'openai'

export interface EducationalContent {
  success: boolean
  title: string
  description: string
  storyNarrative: string[]
  keyTerms: Array<{
    term: string
    definition: string
  }>
  quizQuestions: Array<{
    id: string
    question: string
    type: 'multiple-choice' | 'ar-interaction' | 'tap-target'
    options?: string[]
    correctAnswer?: string
    explanation?: string
  }>
  error?: string
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function generateEducationalContent(extractedText: string): Promise<EducationalContent> {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return generateMockContent(extractedText)
    }

    const prompt = `
You are an educational content creator specializing in AR textbook experiences for students. 

Given this text from a textbook: "${extractedText}"

Please create engaging educational content with the following structure:

1. A compelling title (max 60 characters)
2. A brief description (max 200 characters)
3. A story narrative broken into 6-8 engaging segments that explain the concept in a storytelling format suitable for students
4. 5-8 key terms with clear definitions
5. 3-5 quiz questions of different types

The content should be:
- Age-appropriate and engaging
- Educational and accurate
- Suitable for AR visualization
- Interactive and immersive

Format your response as valid JSON with this exact structure:
{
  "title": "string",
  "description": "string", 
  "storyNarrative": ["segment1", "segment2", ...],
  "keyTerms": [{"term": "string", "definition": "string"}, ...],
  "quizQuestions": [
    {
      "id": "q1",
      "question": "string",
      "type": "multiple-choice",
      "options": ["option1", "option2", "option3", "option4"],
      "correctAnswer": "option1",
      "explanation": "string"
    },
    {
      "id": "q2", 
      "question": "string",
      "type": "ar-interaction",
      "correctAnswer": "string",
      "explanation": "string"
    }
  ]
}
`

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are an expert educational content creator. Always respond with valid JSON only, no additional text."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    })

    const responseContent = completion.choices[0]?.message?.content
    if (!responseContent) {
      throw new Error('No response from OpenAI')
    }

    // Parse JSON response
    const parsedContent = JSON.parse(responseContent)
    
    return {
      success: true,
      title: parsedContent.title,
      description: parsedContent.description,
      storyNarrative: parsedContent.storyNarrative,
      keyTerms: parsedContent.keyTerms,
      quizQuestions: parsedContent.quizQuestions,
    }

  } catch (error) {
    console.error('Content generation error:', error)
    
    // Fallback to mock content
    return generateMockContent(extractedText)
  }
}

function generateMockContent(extractedText: string): EducationalContent {
  // Generate basic content based on text analysis
  const words = extractedText.split(' ')
  const wordCount = words.length
  
  // Try to detect subject matter
  const isScience = /photosynthesis|cell|atom|molecule|energy|biology|chemistry|physics/i.test(extractedText)
  const isMath = /equation|formula|calculate|solve|geometry|algebra|mathematics/i.test(extractedText)
  const isHistory = /war|century|ancient|civilization|empire|revolution|historical/i.test(extractedText)
  
  let subject = 'General Knowledge'
  if (isScience) subject = 'Science'
  else if (isMath) subject = 'Mathematics'
  else if (isHistory) subject = 'History'

  // Generate title from first meaningful words
  const meaningfulWords = words.filter(word => 
    word.length > 3 && 
    !/^(the|and|but|for|are|with|this|that|from|they|have|been|said|each|which|their|time|will|about|would|there|could|other|after|first|well|many|some|these|may|then|them|two|more|very|what|know|just|most|get|through|back|much|good|also|before|go|come|right|take|way|years|work|see|only|over|think|even|place|where|help|put|different|away|again|old|number|great|tell|men|say|small|every|found|still|between|name|should|home|give|water|room|mother|thing|world|school|head|food|without|though|while|might|something|both|those|often|until|same|another|since|better|best|less|enough|far|took|being|nothing|turn|several|under|always)$/i.test(word)
  ).slice(0, 3)
  
  const title = meaningfulWords.length > 0 
    ? meaningfulWords.join(' ').replace(/[^\w\s]/g, '').trim()
    : `${subject} Exploration`

  return {
    success: true,
    title: title.length > 60 ? title.substring(0, 60) : title,
    description: `Explore ${subject.toLowerCase()} concepts through interactive AR visualization and engaging storytelling.`,
    storyNarrative: [
      "Welcome to an exciting educational journey where we'll explore fascinating concepts together!",
      "Let's dive deep into the subject matter and discover the amazing principles that govern our world.",
      "Through interactive visualization, we can see how different elements work together in harmony.",
      "Every detail has a story to tell, and every concept builds upon the previous one.",
      "By the end of this experience, you'll have a comprehensive understanding of the topic.",
      "Remember, learning is an adventure, and every question leads to new discoveries!",
    ],
    keyTerms: [
      { term: "Concept", definition: "A fundamental idea or principle in the subject area" },
      { term: "Analysis", definition: "The process of examining something in detail" },
      { term: "Understanding", definition: "The ability to comprehend and grasp the meaning" },
      { term: "Application", definition: "The practical use of knowledge or concepts" },
      { term: "Synthesis", definition: "The combination of ideas to form a new understanding" },
    ],
    quizQuestions: [
      {
        id: "q1",
        question: "What is the main concept discussed in this content?",
        type: "multiple-choice",
        options: ["Basic principles", "Advanced theories", "Historical facts", "Mathematical formulas"],
        correctAnswer: "Basic principles",
        explanation: "The content focuses on fundamental concepts and principles in the subject area."
      },
      {
        id: "q2",
        question: "Tap on the element that represents the core idea",
        type: "ar-interaction",
        correctAnswer: "main_concept",
        explanation: "The central element in the visualization represents the main concept being taught."
      },
    ],
  }
}