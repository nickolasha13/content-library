import React, { useState, useEffect } from 'react';
import QuizList from './QuizList.jsx';
import QuizForm from './QuizForm.jsx';
import QuizDetail from './QuizDetail.jsx';
import CategoryManagement from './CategoryManagement.jsx';
import QuizVersionHistory from './QuizVersionHistory.jsx';
import QuizVersionView from './QuizVersionView.jsx';

const QuizApp = () => {
    const [currentView, setCurrentView] = useState('list');
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [selectedVersionId, setSelectedVersionId] = useState(null);
    const [quizzes, setQuizzes] = useState([]);
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);

    useEffect(() => {
        loadQuizzes();
        loadCategories();
        loadTags();
    }, []);

    const loadQuizzes = async () => {
        try {
            const response = await fetch('/api/quizzes');
            if (response.ok) {
                const data = await response.json();
                setQuizzes(data.member || data['hydra:member'] || []);
            }
        } catch (error) {
            console.error('Error loading quizzes:', error);
        }
    };

    const loadCategories = async () => {
        try {
            const response = await fetch('/api/categories');
            if (response.ok) {
                const data = await response.json();
                setCategories(data.member || data['hydra:member'] || []);
            }
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    };

    const loadTags = async () => {
        try {
            const response = await fetch('/api/tags');
            if (response.ok) {
                const data = await response.json();
                setTags(data.member || data['hydra:member'] || []);
            }
        } catch (error) {
            console.error('Error loading tags:', error);
        }
    };

    const handleCreateQuiz = () => {
        setSelectedQuiz(null);
        setCurrentView('form');
    };

    const handleEditQuiz = async (quiz) => {
        try {
            const response = await fetch(`/api/quizzes/${quiz.id}`);
            if (response.ok) {
                const fullQuiz = await response.json();
                setSelectedQuiz(fullQuiz);
                setCurrentView('form');
            }
        } catch (error) {
            console.error('Error loading quiz for editing:', error);
            setSelectedQuiz(quiz);
            setCurrentView('form');
        }
    };

    const handleViewQuiz = async (quiz) => {
        try {
            const response = await fetch(`/api/quizzes/${quiz.id}`);
            if (response.ok) {
                const fullQuiz = await response.json();

                if (fullQuiz.questions && fullQuiz.questions.length > 0) {
                    const questionsPromises = fullQuiz.questions.map(async (questionRef) => {
                        const questionId = typeof questionRef === 'string' ? questionRef.split('/').pop() : questionRef.id;
                        const questionResponse = await fetch(`/api/questions/${questionId}`);
                        if (questionResponse.ok) {
                            const question = await questionResponse.json();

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
                    fullQuiz.questions = fullQuestions.filter(q => q !== null);
                }

                setSelectedQuiz(fullQuiz);
                setCurrentView('detail');
            }
        } catch (error) {
            console.error('Error loading quiz details:', error);
            setSelectedQuiz(quiz);
            setCurrentView('detail');
        }
    };

    const handleSaveQuiz = async (quizData) => {
        try {
            const { questions, ...quizWithoutQuestions } = quizData;

            const url = selectedQuiz ? `/api/quizzes/${selectedQuiz.id}` : '/api/quizzes';
            const method = selectedQuiz ? 'PATCH' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': selectedQuiz ? 'application/merge-patch+json' : 'application/ld+json',
                },
                body: JSON.stringify(quizWithoutQuestions),
            });

            if (response.ok) {
                const savedQuiz = await response.json();

                if (!selectedQuiz && questions && questions.length > 0) {
                    for (const question of questions) {
                        try {
                            const questionResponse = await fetch('/api/questions', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/ld+json',
                                },
                                body: JSON.stringify({
                                    ...question,
                                    quiz: `/api/quizzes/${savedQuiz.id}`
                                }),
                            });

                            if (!questionResponse.ok) {
                                const errorText = await questionResponse.text();
                                console.error('Failed to save question:', questionResponse.status, errorText);
                                console.error('Question data sent:', JSON.stringify({
                                    ...question,
                                    quiz: `/api/quizzes/${savedQuiz.id}`
                                }, null, 2));
                            }
                        } catch (error) {
                            console.error('Error creating question:', error);
                        }
                    }
                }

                await loadQuizzes();
                setCurrentView('list');
                setSelectedQuiz(null);
            } else {
                console.error('Failed to save quiz');
            }
        } catch (error) {
            console.error('Error saving quiz:', error);
        }
    };

    const handleDeleteQuiz = async (quizId) => {
        if (window.confirm('Are you sure you want to delete this quiz?')) {
            try {
                const response = await fetch(`/api/quizzes/${quizId}`, {
                    method: 'DELETE',
                });

                if (response.ok) {
                    await loadQuizzes();
                }
            } catch (error) {
                console.error('Error deleting quiz:', error);
            }
        }
    };

    const handleViewVersionHistory = (quiz) => {
        setSelectedQuiz(quiz);
        setCurrentView('version-history');
    };

    const handleViewVersion = (version) => {
        setSelectedVersionId(version.id);
        setCurrentView('version-view');
    };

    const handleRestoreVersion = async () => {
        await loadQuizzes();
        if (selectedQuiz) {
            const updatedQuiz = quizzes.find(q => q.id === selectedQuiz.id);
            if (updatedQuiz) {
                setSelectedQuiz(updatedQuiz);
            }
        }
        setCurrentView('detail');
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-6">
                        <div className="flex items-center">
                            <h1 className="text-3xl font-bold text-gray-900">
                                Quiz Management
                            </h1>
                        </div>
                        <div className="flex space-x-4">
                            <button
                                onClick={() => setCurrentView('list')}
                                className={`px-4 py-2 rounded-md ${
                                    currentView === 'list'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                All Quizzes
                            </button>
                            <button
                                onClick={() => setCurrentView('categories')}
                                className={`px-4 py-2 rounded-md ${
                                    currentView === 'categories'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                            >
                                Categories
                            </button>
                            <button
                                onClick={handleCreateQuiz}
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md"
                            >
                                Create Quiz
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {currentView === 'list' && (
                    <QuizList
                        quizzes={quizzes}
                        onView={handleViewQuiz}
                        onEdit={handleEditQuiz}
                        onDelete={handleDeleteQuiz}
                    />
                )}

                {currentView === 'form' && (
                    <QuizForm
                        quiz={selectedQuiz}
                        categories={categories}
                        tags={tags}
                        onSave={handleSaveQuiz}
                        onCancel={() => setCurrentView('list')}
                    />
                )}

                {currentView === 'detail' && selectedQuiz && (
                    <QuizDetail
                        quiz={selectedQuiz}
                        onEdit={handleEditQuiz}
                        onBack={() => setCurrentView('list')}
                        onViewVersionHistory={handleViewVersionHistory}
                    />
                )}

                {currentView === 'version-history' && selectedQuiz && (
                    <QuizVersionHistory
                        quiz={selectedQuiz}
                        onBack={() => setCurrentView('detail')}
                        onViewVersion={handleViewVersion}
                        onRestoreVersion={handleRestoreVersion}
                    />
                )}

                {currentView === 'version-view' && selectedQuiz && selectedVersionId && (
                    <QuizVersionView
                        quiz={selectedQuiz}
                        versionId={selectedVersionId}
                        onBack={() => setCurrentView('version-history')}
                    />
                )}

                {currentView === 'categories' && (
                    <CategoryManagement
                        onBack={() => setCurrentView('list')}
                    />
                )}
            </div>
        </div>
    );
};

export default QuizApp;
