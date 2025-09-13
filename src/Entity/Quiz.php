<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use App\Repository\QuizRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: QuizRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource]
class Quiz
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Assert\NotBlank]
    #[Assert\Length(max: 255)]
    private ?string $title = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $description = null;

    #[ORM\Column(length: 10)]
    #[Assert\Regex(pattern: '/^v\d+\.\d+\.\d+$/')]
    private ?string $version = 'v1.0.0';

    #[ORM\Column]
    private ?\DateTimeImmutable $createdAt = null;

    #[ORM\Column]
    private ?\DateTimeImmutable $updatedAt = null;

    #[ORM\Column(type: 'boolean')]
    private bool $isActive = true;

    #[ORM\OneToMany(targetEntity: Question::class, mappedBy: 'quiz', orphanRemoval: true, cascade: ['persist'])]
    #[ORM\OrderBy(['position' => 'ASC'])]
    private Collection $questions;

    #[ORM\OneToMany(targetEntity: ClientQuiz::class, mappedBy: 'quiz', orphanRemoval: true)]
    private Collection $clientQuizzes;

    #[ORM\OneToMany(targetEntity: QuizVersion::class, mappedBy: 'quiz', orphanRemoval: true)]
    private Collection $versions;

    public function __construct()
    {
        $this->questions = new ArrayCollection();
        $this->clientQuizzes = new ArrayCollection();
        $this->versions = new ArrayCollection();
        $this->createdAt = new \DateTimeImmutable();
        $this->updatedAt = new \DateTimeImmutable();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTitle(): ?string
    {
        return $this->title;
    }

    public function setTitle(string $title): static
    {
        $this->title = $title;
        $this->updateTimestamp();
        return $this;
    }

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): static
    {
        $this->description = $description;
        $this->updateTimestamp();
        return $this;
    }

    public function getVersion(): ?string
    {
        return $this->version;
    }

    public function setVersion(string $version): static
    {
        $this->version = $version;
        $this->updateTimestamp();
        return $this;
    }

    public function incrementVersion(): static
    {
        if (preg_match('/^v(\d+)\.(\d+)\.(\d+)$/', $this->version, $matches)) {
            $major = (int)$matches[1];
            $minor = (int)$matches[2];
            $patch = (int)$matches[3] + 1;
            $this->version = "v{$major}.{$minor}.{$patch}";
            $this->updateTimestamp();
        }
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeImmutable
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeImmutable $createdAt): static
    {
        $this->createdAt = $createdAt;
        return $this;
    }

    public function getUpdatedAt(): ?\DateTimeImmutable
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(\DateTimeImmutable $updatedAt): static
    {
        $this->updatedAt = $updatedAt;
        return $this;
    }

    public function isIsActive(): bool
    {
        return $this->isActive;
    }

    public function setIsActive(bool $isActive): static
    {
        $this->isActive = $isActive;
        $this->updateTimestamp();
        return $this;
    }

    /**
     * @return Collection<int, Question>
     */
    public function getQuestions(): Collection
    {
        return $this->questions;
    }

    public function addQuestion(Question $question): static
    {
        if (!$this->questions->contains($question)) {
            $this->questions->add($question);
            $question->setQuiz($this);
            $this->updateTimestamp();
        }
        return $this;
    }

    public function removeQuestion(Question $question): static
    {
        if ($this->questions->removeElement($question)) {
            if ($question->getQuiz() === $this) {
                $question->setQuiz(null);
            }
            $this->updateTimestamp();
        }
        return $this;
    }

    /**
     * @return Collection<int, ClientQuiz>
     */
    public function getClientQuizzes(): Collection
    {
        return $this->clientQuizzes;
    }

    public function addClientQuiz(ClientQuiz $clientQuiz): static
    {
        if (!$this->clientQuizzes->contains($clientQuiz)) {
            $this->clientQuizzes->add($clientQuiz);
            $clientQuiz->setQuiz($this);
        }
        return $this;
    }

    public function removeClientQuiz(ClientQuiz $clientQuiz): static
    {
        if ($this->clientQuizzes->removeElement($clientQuiz)) {
            if ($clientQuiz->getQuiz() === $this) {
                $clientQuiz->setQuiz(null);
            }
        }
        return $this;
    }

    
    /**
     * @return Collection<int, QuizVersion>
     */
    public function getVersions(): Collection
    {
        return $this->versions;
    }

    public function addVersion(QuizVersion $version): static
    {
        if (!$this->versions->contains($version)) {
            $this->versions->add($version);
            $version->setQuiz($this);
        }
        return $this;
    }

    public function removeVersion(QuizVersion $version): static
    {
        if ($this->versions->removeElement($version)) {
            if ($version->getQuiz() === $this) {
                $version->setQuiz(null);
            }
        }
        return $this;
    }



    public function createManualVersion(string $changeNotes, ?string $createdBy = null): QuizVersion
    {
        $version = new QuizVersion();
        $version->setQuiz($this);
        $version->setVersion($this->version);
        $version->setTitle($this->title);
        $version->setDescription($this->description);
        $version->setIsActive($this->isActive);
        
        // Serialize questions manually for manual version creation
        $questionsData = [];
        foreach ($this->questions as $question) {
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
        $version->setQuestionsSnapshot($questionsData);
        $version->setChangeNotes($changeNotes);
        $version->setCreatedBy($createdBy);
        
        $this->addVersion($version);
        return $version;
    }

    private function updateTimestamp(): void
    {
        $this->updatedAt = new \DateTimeImmutable();
    }
}
