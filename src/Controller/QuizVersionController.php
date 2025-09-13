<?php

namespace App\Controller;

use App\Entity\Quiz;
use App\Entity\QuizVersion;
use App\Repository\QuizRepository;
use App\Repository\QuizVersionRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/quizzes/{quizId}/versions')]
class QuizVersionController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $entityManager,
        private QuizRepository $quizRepository,
        private QuizVersionRepository $versionRepository
    ) {}

    #[Route('', methods: ['GET'])]
    public function getVersions(int $quizId): JsonResponse
    {
        $quiz = $this->quizRepository->find($quizId);
        if (!$quiz) {
            return new JsonResponse(['error' => 'Quiz not found'], Response::HTTP_NOT_FOUND);
        }

        $versions = $this->versionRepository->findByQuizOrderedByVersion($quiz);

        $versionData = array_map(function (QuizVersion $version) {
            return [
                'id' => $version->getId(),
                'version' => $version->getVersion(),
                'title' => $version->getTitle(),
                'description' => $version->getDescription(),
                'isActive' => $version->isIsActive(),
                'createdAt' => $version->getCreatedAt()->format('c'),
                'changeNotes' => $version->getChangeNotes(),
                'createdBy' => $version->getCreatedBy(),
                'questionCount' => count($version->getQuestionsSnapshot()),
            ];
        }, $versions);

        return new JsonResponse([
            'quiz' => [
                'id' => $quiz->getId(),
                'title' => $quiz->getTitle(),
                'currentVersion' => $quiz->getVersion(),
            ],
            'versions' => $versionData,
            'totalVersions' => count($versionData)
        ]);
    }

    #[Route('/{versionId}', methods: ['GET'])]
    public function getVersion(int $quizId, int $versionId): JsonResponse
    {
        $quiz = $this->quizRepository->find($quizId);
        if (!$quiz) {
            return new JsonResponse(['error' => 'Quiz not found'], Response::HTTP_NOT_FOUND);
        }

        $version = $this->versionRepository->find($versionId);
        if (!$version || $version->getQuiz()->getId() !== $quizId) {
            return new JsonResponse(['error' => 'Version not found'], Response::HTTP_NOT_FOUND);
        }

        return new JsonResponse([
            'id' => $version->getId(),
            'version' => $version->getVersion(),
            'title' => $version->getTitle(),
            'description' => $version->getDescription(),
            'isActive' => $version->isIsActive(),
            'questions' => $version->getQuestionsSnapshot(),
            'createdAt' => $version->getCreatedAt()->format('c'),
            'changeNotes' => $version->getChangeNotes(),
            'createdBy' => $version->getCreatedBy(),
            'quiz' => [
                'id' => $quiz->getId(),
                'title' => $quiz->getTitle(),
                'currentVersion' => $quiz->getVersion(),
            ]
        ]);
    }

    #[Route('', methods: ['POST'])]
    public function createVersion(int $quizId, Request $request): JsonResponse
    {
        $quiz = $this->quizRepository->find($quizId);
        if (!$quiz) {
            return new JsonResponse(['error' => 'Quiz not found'], Response::HTTP_NOT_FOUND);
        }

        $content = $request->getContent();
        $data = $content ? json_decode($content, true) : [];

        $changeNotes = $data['changeNotes'] ?? 'Manual version created';
        $createdBy = $data['createdBy'] ?? null;

        $version = $quiz->createManualVersion($changeNotes, $createdBy);
        $this->entityManager->persist($version);
        $this->entityManager->flush();

        return new JsonResponse([
            'id' => $version->getId(),
            'version' => $version->getVersion(),
            'title' => $version->getTitle(),
            'description' => $version->getDescription(),
            'createdAt' => $version->getCreatedAt()->format('c'),
            'changeNotes' => $version->getChangeNotes(),
            'createdBy' => $version->getCreatedBy(),
            'message' => 'Version created successfully'
        ], Response::HTTP_CREATED);
    }

    #[Route('/{versionId}/restore', methods: ['POST'])]
    public function restoreVersion(int $quizId, int $versionId, Request $request): JsonResponse
    {
        $quiz = $this->quizRepository->find($quizId);
        if (!$quiz) {
            return new JsonResponse(['error' => 'Quiz not found'], Response::HTTP_NOT_FOUND);
        }

        $version = $this->versionRepository->find($versionId);
        if (!$version || $version->getQuiz()->getId() !== $quizId) {
            return new JsonResponse(['error' => 'Version not found'], Response::HTTP_NOT_FOUND);
        }

        $data = json_decode($request->getContent(), true);
        $restoreNotes = $data['restoreNotes'] ?? "Restored from version {$version->getVersion()}";

        $backupVersion = $quiz->createManualVersion("Backup before restore to {$version->getVersion()}", $data['createdBy'] ?? null);
        $this->entityManager->persist($backupVersion);

        $quiz->setTitle($version->getTitle());
        $quiz->setDescription($version->getDescription());
        $quiz->setIsActive($version->isIsActive());

        foreach ($quiz->getQuestions()->toArray() as $question) {
            $quiz->removeQuestion($question);
            $this->entityManager->remove($question);
        }

        $questionsSnapshot = $version->getQuestionsSnapshot();
        foreach ($questionsSnapshot as $questionData) {
            $question = new \App\Entity\Question();
            $question->setTitle($questionData['title']);
            $question->setQuestion($questionData['question']);
            $question->setType($questionData['type']);
            $question->setOptions($questionData['options']);
            $question->setCorrectAnswer($questionData['correctAnswer']);
            $question->setExplanation($questionData['explanation']);
            $question->setPosition($questionData['position']);
            $question->setIsRequired($questionData['isRequired']);

            $quiz->addQuestion($question);
            $this->entityManager->persist($question);
        }

        $restoreVersion = $quiz->createManualVersion($restoreNotes, $data['createdBy'] ?? null);
        $this->entityManager->persist($restoreVersion);

        $this->entityManager->flush();

        return new JsonResponse([
            'message' => 'Quiz restored successfully',
            'quiz' => [
                'id' => $quiz->getId(),
                'title' => $quiz->getTitle(),
                'description' => $quiz->getDescription(),
                'version' => $quiz->getVersion(),
                'questionCount' => $quiz->getQuestions()->count(),
            ],
            'restoredFrom' => [
                'version' => $version->getVersion(),
                'createdAt' => $version->getCreatedAt()->format('c'),
            ]
        ]);
    }

    #[Route('/{versionId}', methods: ['DELETE'])]
    public function deleteVersion(int $quizId, int $versionId): JsonResponse
    {
        $quiz = $this->quizRepository->find($quizId);
        if (!$quiz) {
            return new JsonResponse(['error' => 'Quiz not found'], Response::HTTP_NOT_FOUND);
        }

        $version = $this->versionRepository->find($versionId);
        if (!$version || $version->getQuiz()->getId() !== $quizId) {
            return new JsonResponse(['error' => 'Version not found'], Response::HTTP_NOT_FOUND);
        }

        $this->entityManager->remove($version);
        $this->entityManager->flush();

        return new JsonResponse([
            'message' => 'Version deleted successfully'
        ]);
    }
}
