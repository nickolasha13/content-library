<?php

namespace App\EventListener;

use App\Entity\Quiz;
use App\Entity\QuizVersion;
use Doctrine\ORM\Event\PreUpdateEventArgs;
use Doctrine\ORM\Event\PostUpdateEventArgs;
use Doctrine\ORM\Events;
use Doctrine\Bundle\DoctrineBundle\EventSubscriber\EventSubscriberInterface;
use Doctrine\ORM\EntityManagerInterface;

class QuizVersionListener implements EventSubscriberInterface
{
    private EntityManagerInterface $entityManager;
    private array $quizSnapshots = [];

    public function __construct(EntityManagerInterface $entityManager)
    {
        $this->entityManager = $entityManager;
    }

    public function getSubscribedEvents(): array
    {
        return [
            Events::preUpdate,
            Events::postUpdate,
        ];
    }

    public function preUpdate(PreUpdateEventArgs $args): void
    {
        $entity = $args->getObject();

        if (!$entity instanceof Quiz) {
            return;
        }

        // Store the current state before update for version creation
        $this->quizSnapshots[$entity->getId()] = [
            'version' => $entity->getVersion(),
            'title' => $entity->getTitle(),
            'description' => $entity->getDescription(),
            'isActive' => $entity->isIsActive(),
            'questions' => $this->serializeQuestions($entity),
        ];

        // Increment version
        $entity->incrementVersion();
    }

    public function postUpdate(PostUpdateEventArgs $args): void
    {
        $entity = $args->getObject();

        if (!$entity instanceof Quiz) {
            return;
        }

        $quizId = $entity->getId();
        
        // Create version snapshot with the stored pre-update state
        if (isset($this->quizSnapshots[$quizId])) {
            $snapshot = $this->quizSnapshots[$quizId];
            
            $version = new QuizVersion();
            $version->setQuiz($entity);
            $version->setVersion($snapshot['version']);
            $version->setTitle($snapshot['title']);
            $version->setDescription($snapshot['description']);
            $version->setIsActive($snapshot['isActive']);
            $version->setQuestionsSnapshot($snapshot['questions']);
            $version->setChangeNotes('Auto-saved before update');
            $version->setCreatedBy('System');

            $this->entityManager->persist($version);
            $this->entityManager->flush();

            // Clean up
            unset($this->quizSnapshots[$quizId]);
        }
    }

    private function serializeQuestions(Quiz $quiz): array
    {
        $questionsData = [];
        foreach ($quiz->getQuestions() as $question) {
            $questionsData[] = [
                'id' => $question->getId(),
                'title' => $question->getTitle(),
                'question' => $question->getQuestion(),
                'type' => $question->getType(),
                'options' => $question->getOptions(),
                'correctAnswer' => $question->getCorrectAnswer(),
                'explanation' => $question->getExplanation(),
                'position' => $question->getPosition(),
                'isRequired' => $question->isIsRequired(),
                'category' => $question->getCategory() ? $question->getCategory()->getName() : null,
            ];
        }
        return $questionsData;
    }
}