import React, { useState, useEffect } from 'react';
import QuestionForm from './QuestionForm.jsx';

const QuizForm = ({ quiz, categories, tags, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        isActive: true,
        questions: []
    });
    const [currentQuestion, setCurrentQuestion] = useState(null);
    const [showQuestionForm, setShowQuestionForm] = useState(false);

    useEffect(() => {
        const loadQuizData = async () => {
            if (quiz) {
                let questions = [];
                
                // If quiz has questions, load full question objects
                if (quiz.questions && quiz.questions.length > 0) {
                    try {
                        const questionsPromises = quiz.questions.map(async (questionRef) => {
                            const questionId = typeof questionRef === 'string' ? questionRef.split('/').pop() : questionRef.id;
                            const questionResponse = await fetch(`/api/questions/${questionId}`);
                            if (questionResponse.ok) {
                                const question = await questionResponse.json();
                                
                                // Load category name if category is an IRI
                                if (question.category && typeof question.category === 'string' && question.category.startsWith('/api/categories/')) {
                                    try {
                                        const categoryId = question.category.split('/').pop();
                                        const categoryResponse = await fetch(`/api/categories/${categoryId}`);
                                        if (categoryResponse.ok) {
                                            const categoryData = await categoryResponse.json();
                                            question.category = categoryData;
                                        }
                                    } catch (error) {
                                        console.error('Error loading category:', error);
                                    }
                                }
                                
                                return question;
                            }
                            return null;
                        });
                        const fullQuestions = await Promise.all(questionsPromises);
                        questions = fullQuestions.filter(q => q !== null);
                    } catch (error) {
                        console.error('Error loading questions:', error);
                    }
                }
                
                setFormData({
                    title: quiz.title || '',
                    description: quiz.description || '',
                    isActive: quiz.isActive !== undefined ? quiz.isActive : true,
                    questions: questions
                });
            }
        };
        
        loadQuizData();
    }, [quiz]);

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const handleAddQuestion = () => {
        setCurrentQuestion(null);
        setShowQuestionForm(true);
    };

    const handleEditQuestion = (question, index) => {
        setCurrentQuestion({ ...question, index });
        setShowQuestionForm(true);
    };

    const handleSaveQuestion = async (questionData) => {
        if (quiz && quiz.id) {
            // If editing an existing quiz, save question to API
            try {
                const questionWithQuiz = {
                    ...questionData,
                    quiz: `/api/quizzes/${quiz.id}`
                };

                const url = currentQuestion && currentQuestion.id 
                    ? `/api/questions/${currentQuestion.id}` 
                    : '/api/questions';
                const method = currentQuestion && currentQuestion.id ? 'PATCH' : 'POST';
                
                const response = await fetch(url, {
                    method,
                    headers: {
                        'Content-Type': currentQuestion && currentQuestion.id ? 'application/merge-patch+json' : 'application/ld+json',
                    },
                    body: JSON.stringify(questionWithQuiz),
                });

                if (response.ok) {
                    // Reload quiz data to get updated questions
                    const updatedQuizResponse = await fetch(`/api/quizzes/${quiz.id}`);
                    if (updatedQuizResponse.ok) {
                        const updatedQuiz = await updatedQuizResponse.json();
                        // Load full question objects instead of just references
                        if (updatedQuiz.questions && updatedQuiz.questions.length > 0) {
                            const questionsPromises = updatedQuiz.questions.map(async (questionRef) => {
                                const questionId = typeof questionRef === 'string' ? questionRef.split('/').pop() : questionRef.id;
                                const questionResponse = await fetch(`/api/questions/${questionId}`);
                                return questionResponse.ok ? await questionResponse.json() : null;
                            });
                            const fullQuestions = await Promise.all(questionsPromises);
                            setFormData(prev => ({ ...prev, questions: fullQuestions.filter(q => q !== null) }));
                        } else {
                            setFormData(prev => ({ ...prev, questions: [] }));
                        }
                    }
                } else {
                    console.error('Failed to save question');
                }
            } catch (error) {
                console.error('Error saving question:', error);
            }
        } else {
            // For new quizzes, just store in local state
            const updatedQuestions = [...formData.questions];
            
            if (currentQuestion && currentQuestion.index !== undefined) {
                updatedQuestions[currentQuestion.index] = questionData;
            } else {
                questionData.position = updatedQuestions.length + 1;
                updatedQuestions.push(questionData);
            }
            
            setFormData({ ...formData, questions: updatedQuestions });
        }
        
        setShowQuestionForm(false);
        setCurrentQuestion(null);
    };

    const handleDeleteQuestion = (index) => {
        if (window.confirm('Are you sure you want to delete this question?')) {
            const updatedQuestions = formData.questions.filter((_, i) => i !== index);
            updatedQuestions.forEach((q, i) => q.position = i + 1);
            setFormData({ ...formData, questions: updatedQuestions });
        }
    };

    const moveQuestion = (index, direction) => {
        const updatedQuestions = [...formData.questions];
        const newIndex = direction === 'up' ? index - 1 : index + 1;
        
        if (newIndex >= 0 && newIndex < updatedQuestions.length) {
            [updatedQuestions[index], updatedQuestions[newIndex]] = [updatedQuestions[newIndex], updatedQuestions[index]];
            updatedQuestions.forEach((q, i) => q.position = i + 1);
            setFormData({ ...formData, questions: updatedQuestions });
        }
    };

    if (showQuestionForm) {
        return (
            <QuestionForm
                question={currentQuestion}
                categories={categories}
                tags={tags}
                onSave={handleSaveQuestion}
                onCancel={() => setShowQuestionForm(false)}
            />
        );
    }

    return (
        <div className="bg-white shadow sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-gray-900 mb-4">
                    {quiz ? 'Edit Quiz' : 'Create New Quiz'}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                            Quiz Title *
                        </label>
                        <input
                            type="text"
                            id="title"
                            required
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">
                            Description
                        </label>
                        <textarea
                            id="description"
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-center">
                        <input
                            id="isActive"
                            type="checkbox"
                            checked={formData.isActive}
                            onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
                            Active Quiz
                        </label>
                    </div>

                    <div className="border-t border-gray-200 pt-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-medium text-gray-900">Questions</h3>
                            <button
                                type="button"
                                onClick={handleAddQuestion}
                                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
                            >
                                Add Question
                            </button>
                        </div>

                        {formData.questions.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">No questions added yet.</p>
                        ) : (
                            <div className="space-y-4">
                                {formData.questions.map((question, index) => (
                                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                                        <div className="flex justify-between items-start">
                                            <div className="flex-1">
                                                <h4 className="font-medium text-gray-900">{question.title}</h4>
                                                <p className="text-gray-600 mt-1">{question.question}</p>
                                                <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                                                    <span>Type: {question.type}</span>
                                                    <span>Position: {question.position}</span>
                                                </div>
                                            </div>
                                            <div className="flex space-x-2">
                                                <button
                                                    type="button"
                                                    onClick={() => moveQuestion(index, 'up')}
                                                    disabled={index === 0}
                                                    className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => moveQuestion(index, 'down')}
                                                    disabled={index === formData.questions.length - 1}
                                                    className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                                                >
                                                    ↓
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleEditQuestion(question, index)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteQuestion(index)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end space-x-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-md shadow-sm text-sm font-medium"
                        >
                            {quiz ? 'Update Quiz' : 'Create Quiz'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default QuizForm;