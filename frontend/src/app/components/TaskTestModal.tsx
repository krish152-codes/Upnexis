import { useState } from 'react';
import { X, CheckCircle, XCircle, Award } from 'lucide-react';
import { TestQuestion, TestResult } from '../context/AppContext';
import { Button } from './Button';
import { Card } from './Card';

interface TaskTestModalProps {
  taskTitle: string;
  questions: TestQuestion[];
  onSubmit: (answers: number[]) => void;
  onClose: () => void;
  testResult?: TestResult;
}

export function TaskTestModal({ taskTitle, questions, onSubmit, onClose, testResult }: TaskTestModalProps) {
  const [answers, setAnswers] = useState<number[]>(new Array(questions.length).fill(-1));
  const [submitted, setSubmitted] = useState(false);

  const handleAnswerSelect = (questionIndex: number, optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = () => {
    if (answers.some(a => a === -1)) {
      alert('Please answer all questions before submitting');
      return;
    }
    onSubmit(answers);
    setSubmitted(true);
  };

  const allAnswered = answers.every(a => a !== -1);

  if (testResult && submitted) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn">
        <Card className="max-w-md w-full relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="text-center py-8">
            {testResult.passed ? (
              <>
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-scaleIn">
                  <CheckCircle className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-green-600 mb-2">Congratulations!</h2>
                <p className="text-gray-700 mb-4">You passed the test!</p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-scaleIn">
                  <XCircle className="w-12 h-12 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-red-600 mb-2">Not Quite There</h2>
                <p className="text-gray-700 mb-4">You need 70% to pass. Keep practicing!</p>
              </>
            )}

            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 mb-6">
              <p className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2">
                {testResult.score} / {testResult.totalQuestions}
              </p>
              <p className="text-sm text-gray-600">
                {Math.round((testResult.score / testResult.totalQuestions) * 100)}% Score
              </p>
            </div>

            {testResult.passed && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                <div className="flex items-center gap-2 justify-center text-yellow-700">
                  <Award className="w-5 h-5" />
                  <span className="font-medium">Task Completed! Added to your resume.</span>
                </div>
              </div>
            )}

            <Button onClick={onClose} variant="gradient" className="w-full">
              {testResult.passed ? 'Continue' : 'Try Again Later'}
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn overflow-y-auto">
      <Card className="max-w-3xl w-full my-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Test</h2>
          <p className="text-gray-600">{taskTitle}</p>
          <div className="mt-4 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
            <p className="text-sm text-indigo-700">
              <strong>Pass Requirement:</strong> Answer at least 70% of questions correctly to complete this task.
            </p>
          </div>
        </div>

        <div className="space-y-6 mb-6">
          {questions.map((question, qIndex) => (
            <div key={qIndex} className="p-5 bg-gradient-to-br from-white to-indigo-50/30 rounded-xl border border-indigo-100">
              <h3 className="font-bold text-gray-900 mb-4">
                {qIndex + 1}. {question.question}
              </h3>
              <div className="space-y-3">
                {question.options.map((option, oIndex) => (
                  <button
                    key={oIndex}
                    onClick={() => handleAnswerSelect(qIndex, oIndex)}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${
                      answers[qIndex] === oIndex
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
                        : 'border-gray-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          answers[qIndex] === oIndex
                            ? 'border-indigo-500 bg-indigo-500'
                            : 'border-gray-300'
                        }`}
                      >
                        {answers[qIndex] === oIndex && (
                          <div className="w-2 h-2 bg-white rounded-full"></div>
                        )}
                      </div>
                      <span className={answers[qIndex] === oIndex ? 'font-medium' : ''}>
                        {option}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            onClick={handleSubmit}
            disabled={!allAnswered}
            variant="gradient"
            className="flex-1"
          >
            Submit Test
          </Button>
          <Button onClick={onClose} variant="ghost">
            Cancel
          </Button>
        </div>

        <div className="mt-4 text-center text-sm text-gray-500">
          {answers.filter(a => a !== -1).length} / {questions.length} questions answered
        </div>
      </Card>
    </div>
  );
}
