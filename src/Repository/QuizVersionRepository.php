<?php

namespace App\Repository;

use App\Entity\QuizVersion;
use App\Entity\Quiz;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<QuizVersion>
 */
class QuizVersionRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, QuizVersion::class);
    }

    /**
     * @return QuizVersion[] Returns an array of QuizVersion objects for a specific quiz
     */
    public function findByQuizOrderedByVersion(Quiz $quiz): array
    {
        return $this->createQueryBuilder('qv')
            ->andWhere('qv.quiz = :quiz')
            ->setParameter('quiz', $quiz)
            ->orderBy('qv.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }

    /**
     * Find a specific version of a quiz
     */
    public function findByQuizAndVersion(Quiz $quiz, string $version): ?QuizVersion
    {
        return $this->createQueryBuilder('qv')
            ->andWhere('qv.quiz = :quiz')
            ->andWhere('qv.version = :version')
            ->setParameter('quiz', $quiz)
            ->setParameter('version', $version)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Get the latest version for a quiz
     */
    public function findLatestByQuiz(Quiz $quiz): ?QuizVersion
    {
        return $this->createQueryBuilder('qv')
            ->andWhere('qv.quiz = :quiz')
            ->setParameter('quiz', $quiz)
            ->orderBy('qv.createdAt', 'DESC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();
    }

    /**
     * Count versions for a quiz
     */
    public function countByQuiz(Quiz $quiz): int
    {
        return $this->createQueryBuilder('qv')
            ->select('COUNT(qv.id)')
            ->andWhere('qv.quiz = :quiz')
            ->setParameter('quiz', $quiz)
            ->getQuery()
            ->getSingleScalarResult();
    }
}