import { TestQuestion } from '../context/AppContext';

export function generateTestQuestions(
  domain: string,
  skills: string[],
  difficulty: 'easy' | 'medium' | 'hard'
): TestQuestion[] {
  // This simulates AI-generated questions. In production, this would call OpenAI API
  const questionTemplates = {
    easy: [
      {
        question: `What is the primary purpose of learning ${domain}?`,
        options: [
          'To understand theoretical concepts only',
          'To apply knowledge in real-world scenarios',
          'To memorize facts and figures',
          'To pass examinations'
        ],
        correctAnswer: 1
      },
      {
        question: `Which of the following is a key skill in ${domain}?`,
        options: skills.length > 0 ? [
          skills[0] || 'Problem solving',
          'Unrelated skill',
          'Random capability',
          'None of the above'
        ] : [
          'Problem solving',
          'Memorization',
          'Guessing',
          'None of the above'
        ],
        correctAnswer: 0
      },
      {
        question: `How does ${domain} contribute to career development?`,
        options: [
          'It doesn\'t contribute at all',
          'Only for academic purposes',
          'Builds practical skills valued by employers',
          'Only useful for research'
        ],
        correctAnswer: 2
      }
    ],
    medium: [
      {
        question: `In ${domain}, what is the best approach to solving complex problems?`,
        options: [
          'Guessing the solution',
          'Breaking down into smaller, manageable parts',
          'Avoiding the problem',
          'Copying existing solutions without understanding'
        ],
        correctAnswer: 1
      },
      {
        question: `Which principle is most important when working with ${domain}?`,
        options: [
          'Speed over accuracy',
          'Understanding core concepts before implementation',
          'Following trends blindly',
          'Avoiding challenges'
        ],
        correctAnswer: 1
      },
      {
        question: `What role does ${skills[0] || 'critical thinking'} play in ${domain}?`,
        options: [
          'No significant role',
          'Only for beginners',
          'Essential for analyzing and solving problems effectively',
          'Optional skill'
        ],
        correctAnswer: 2
      },
      {
        question: `How would you apply ${domain} knowledge to real-world projects?`,
        options: [
          'Use theoretical knowledge only',
          'Copy existing projects',
          'Understand requirements and adapt knowledge to solve specific problems',
          'Avoid practical application'
        ],
        correctAnswer: 2
      }
    ],
    hard: [
      {
        question: `What is the most critical factor when architecting a solution in ${domain}?`,
        options: [
          'Using the latest technologies regardless of fit',
          'Understanding requirements, constraints, and trade-offs',
          'Following popular trends',
          'Minimizing development time at all costs'
        ],
        correctAnswer: 1
      },
      {
        question: `In ${domain}, how do you evaluate the effectiveness of your implementation?`,
        options: [
          'If it works, it\'s good enough',
          'Compare against best practices, performance metrics, and scalability',
          'Based on personal preference only',
          'If there are no errors'
        ],
        correctAnswer: 1
      },
      {
        question: `When integrating ${skills[0] || 'advanced concepts'} in ${domain}, what should be prioritized?`,
        options: [
          'Complexity and advanced features',
          'Simplicity, maintainability, and appropriate use',
          'Showing off technical skills',
          'Using every available tool'
        ],
        correctAnswer: 1
      },
      {
        question: `What distinguishes an expert in ${domain} from a beginner?`,
        options: [
          'Years of experience only',
          'Deep understanding, problem-solving ability, and adaptability',
          'Number of certifications',
          'Speed of coding'
        ],
        correctAnswer: 1
      },
      {
        question: `How should you approach learning advanced topics in ${domain}?`,
        options: [
          'Memorize without understanding',
          'Build on fundamentals, practice consistently, and learn from failures',
          'Skip basics and jump to advanced',
          'Rely solely on tutorials'
        ],
        correctAnswer: 1
      }
    ]
  };

  const questions = questionTemplates[difficulty];
  const numQuestions = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 4 : 5;

  return questions.slice(0, numQuestions);
}
