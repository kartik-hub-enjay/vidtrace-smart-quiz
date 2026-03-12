export const DEMO_VIDEOS = [
  {
    id: 'demo-biology',
    title: 'Cell Biology Basics',
    subject: 'Biology',
    thumbnail: 'https://img.youtube.com/vi/URUJD5NEXC8/hqdefault.jpg',
    youtubeUrl: 'https://www.youtube.com/watch?v=URUJD5NEXC8',
    description: 'Learn the fundamentals of cell structure and function.',
    quizJson: {
      quizId: 'demo-bio-001',
      videoMeta: {
        title: 'Cell Biology Basics',
        duration: 240,
        sourceUrl: 'https://www.youtube.com/watch?v=URUJD5NEXC8'
      },
      questions: [
        {
          questionId: 'bio-q1',
          type: 'MCQ',
          questionText: 'What is the primary function of the cell membrane?',
          simplifiedText: 'What does the cell membrane do?',
          options: [
            'A. Produce energy for the cell',
            'B. Control what enters and leaves the cell',
            'C. Store genetic information',
            'D. Break down waste materials'
          ],
          correctAnswer: 'B. Control what enters and leaves the cell',
          explanation: 'The cell membrane acts as a selective barrier, controlling the movement of substances in and out of the cell.',
          chunkId: 'chunk-0',
          startTime: 15,
          microclipStart: 13,
          microclipEnd: 23,
          timestampLabel: '0:13'
        },
        {
          questionId: 'bio-q2',
          type: 'MCQ',
          questionText: 'Which organelle is known as the "powerhouse of the cell"?',
          simplifiedText: 'Which part makes energy in a cell?',
          options: [
            'A. Nucleus',
            'B. Ribosome',
            'C. Mitochondria',
            'D. Golgi apparatus'
          ],
          correctAnswer: 'C. Mitochondria',
          explanation: 'Mitochondria produce ATP through cellular respiration, providing energy for cell functions.',
          chunkId: 'chunk-1',
          startTime: 45,
          microclipStart: 43,
          microclipEnd: 53,
          timestampLabel: '0:43'
        },
        {
          questionId: 'bio-q3',
          type: 'SAQ',
          questionText: 'Explain the difference between prokaryotic and eukaryotic cells in terms of their structure.',
          simplifiedText: 'How are simple and complex cells different?',
          options: null,
          correctAnswer: 'Prokaryotic cells lack a nucleus and membrane-bound organelles, while eukaryotic cells have both.',
          explanation: 'The key difference is that eukaryotic cells have a defined nucleus enclosed by a membrane.',
          chunkId: 'chunk-2',
          startTime: 90,
          microclipStart: 88,
          microclipEnd: 98,
          timestampLabel: '1:28'
        },
        {
          questionId: 'bio-q4',
          type: 'MCQ',
          questionText: 'What is the role of ribosomes in a cell?',
          simplifiedText: 'What do ribosomes do?',
          options: [
            'A. Store water and nutrients',
            'B. Synthesize proteins from amino acids',
            'C. Digest cellular waste',
            'D. Provide structural support'
          ],
          correctAnswer: 'B. Synthesize proteins from amino acids',
          explanation: 'Ribosomes read mRNA instructions to assemble amino acids into proteins essential for cell function.',
          chunkId: 'chunk-3',
          startTime: 130,
          microclipStart: 128,
          microclipEnd: 138,
          timestampLabel: '2:08'
        },
        {
          questionId: 'bio-q5',
          type: 'MCQ',
          questionText: 'Which structure contains the cell\'s genetic material?',
          simplifiedText: 'Where is DNA stored in a cell?',
          options: [
            'A. Cytoplasm',
            'B. Cell wall',
            'C. Nucleus',
            'D. Endoplasmic reticulum'
          ],
          correctAnswer: 'C. Nucleus',
          explanation: 'The nucleus houses the cell\'s DNA and controls gene expression and cell reproduction.',
          chunkId: 'chunk-4',
          startTime: 170,
          microclipStart: 168,
          microclipEnd: 178,
          timestampLabel: '2:48'
        },
        {
          questionId: 'bio-q6',
          type: 'SAQ',
          questionText: 'Describe the function of the endoplasmic reticulum in protein processing.',
          simplifiedText: 'What does the endoplasmic reticulum do?',
          options: null,
          correctAnswer: 'The endoplasmic reticulum folds and transports proteins made by ribosomes.',
          explanation: 'The rough ER has ribosomes attached and processes proteins, while smooth ER handles lipid synthesis.',
          chunkId: 'chunk-5',
          startTime: 210,
          microclipStart: 208,
          microclipEnd: 218,
          timestampLabel: '3:28'
        }
      ]
    }
  },
  {
    id: 'demo-cs',
    title: 'Introduction to Algorithms',
    subject: 'Computer Science',
    thumbnail: 'https://img.youtube.com/vi/rL8X2mlNHPM/hqdefault.jpg',
    youtubeUrl: 'https://www.youtube.com/watch?v=rL8X2mlNHPM',
    description: 'Understand sorting algorithms and Big-O notation.',
    quizJson: {
      quizId: 'demo-cs-001',
      videoMeta: {
        title: 'Introduction to Algorithms',
        duration: 300,
        sourceUrl: 'https://www.youtube.com/watch?v=rL8X2mlNHPM'
      },
      questions: [
        {
          questionId: 'cs-q1',
          type: 'MCQ',
          questionText: 'What does Big-O notation describe?',
          simplifiedText: 'What does Big-O measure?',
          options: [
            'A. The exact running time of a program',
            'B. The worst-case growth rate of an algorithm',
            'C. The amount of memory used',
            'D. The number of lines of code'
          ],
          correctAnswer: 'B. The worst-case growth rate of an algorithm',
          explanation: 'Big-O notation describes how an algorithm\'s time or space requirements grow as the input size increases.',
          chunkId: 'chunk-0',
          startTime: 20,
          microclipStart: 18,
          microclipEnd: 28,
          timestampLabel: '0:18'
        },
        {
          questionId: 'cs-q2',
          type: 'MCQ',
          questionText: 'Which sorting algorithm has an average time complexity of O(n log n)?',
          simplifiedText: 'Which sort is fast on average?',
          options: [
            'A. Bubble Sort',
            'B. Selection Sort',
            'C. Merge Sort',
            'D. Insertion Sort'
          ],
          correctAnswer: 'C. Merge Sort',
          explanation: 'Merge Sort divides the array in half repeatedly and merges sorted halves, achieving O(n log n) average performance.',
          chunkId: 'chunk-1',
          startTime: 60,
          microclipStart: 58,
          microclipEnd: 68,
          timestampLabel: '0:58'
        },
        {
          questionId: 'cs-q3',
          type: 'SAQ',
          questionText: 'Explain why Bubble Sort is considered inefficient for large datasets.',
          simplifiedText: 'Why is Bubble Sort slow for big lists?',
          options: null,
          correctAnswer: 'Bubble Sort has O(n²) time complexity, making it very slow as the dataset grows.',
          explanation: 'Bubble Sort compares adjacent elements repeatedly, requiring many passes through the data.',
          chunkId: 'chunk-2',
          startTime: 100,
          microclipStart: 98,
          microclipEnd: 108,
          timestampLabel: '1:38'
        },
        {
          questionId: 'cs-q4',
          type: 'MCQ',
          questionText: 'What is the best-case time complexity of Insertion Sort?',
          simplifiedText: 'How fast is Insertion Sort at best?',
          options: [
            'A. O(n²)',
            'B. O(n log n)',
            'C. O(n)',
            'D. O(1)'
          ],
          correctAnswer: 'C. O(n)',
          explanation: 'When the array is already sorted, Insertion Sort only makes one comparison per element, achieving O(n).',
          chunkId: 'chunk-3',
          startTime: 150,
          microclipStart: 148,
          microclipEnd: 158,
          timestampLabel: '2:28'
        },
        {
          questionId: 'cs-q5',
          type: 'MCQ',
          questionText: 'Which data structure uses FIFO (First In, First Out) ordering?',
          simplifiedText: 'Which structure uses first-in, first-out?',
          options: [
            'A. Stack',
            'B. Queue',
            'C. Binary Tree',
            'D. Hash Map'
          ],
          correctAnswer: 'B. Queue',
          explanation: 'A queue processes elements in the order they were added, like a line at a store.',
          chunkId: 'chunk-4',
          startTime: 200,
          microclipStart: 198,
          microclipEnd: 208,
          timestampLabel: '3:18'
        },
        {
          questionId: 'cs-q6',
          type: 'SAQ',
          questionText: 'Describe the divide-and-conquer approach used in Merge Sort.',
          simplifiedText: 'How does Merge Sort split and combine data?',
          options: null,
          correctAnswer: 'Merge Sort divides the array into halves, sorts each half recursively, then merges them back together.',
          explanation: 'Divide-and-conquer breaks a problem into smaller subproblems, solves them independently, and combines results.',
          chunkId: 'chunk-5',
          startTime: 250,
          microclipStart: 248,
          microclipEnd: 258,
          timestampLabel: '4:08'
        }
      ]
    }
  },
  {
    id: 'demo-history',
    title: 'The French Revolution',
    subject: 'History',
    thumbnail: 'https://img.youtube.com/vi/lTTvKwCylFY/hqdefault.jpg',
    youtubeUrl: 'https://www.youtube.com/watch?v=lTTvKwCylFY',
    description: 'Key events and causes of the French Revolution.',
    quizJson: {
      quizId: 'demo-hist-001',
      videoMeta: {
        title: 'The French Revolution',
        duration: 280,
        sourceUrl: 'https://www.youtube.com/watch?v=lTTvKwCylFY'
      },
      questions: [
        {
          questionId: 'hist-q1',
          type: 'MCQ',
          questionText: 'In which year did the French Revolution begin?',
          simplifiedText: 'When did the French Revolution start?',
          options: [
            'A. 1776',
            'B. 1789',
            'C. 1799',
            'D. 1804'
          ],
          correctAnswer: 'B. 1789',
          explanation: 'The French Revolution began in 1789 with the storming of the Bastille on July 14.',
          chunkId: 'chunk-0',
          startTime: 10,
          microclipStart: 8,
          microclipEnd: 18,
          timestampLabel: '0:08'
        },
        {
          questionId: 'hist-q2',
          type: 'MCQ',
          questionText: 'What was the Bastille primarily used as before the Revolution?',
          simplifiedText: 'What was the Bastille used for?',
          options: [
            'A. A royal palace',
            'B. A prison',
            'C. A marketplace',
            'D. A church'
          ],
          correctAnswer: 'B. A prison',
          explanation: 'The Bastille was a state prison that became a symbol of royal tyranny and abuse of power.',
          chunkId: 'chunk-1',
          startTime: 50,
          microclipStart: 48,
          microclipEnd: 58,
          timestampLabel: '0:48'
        },
        {
          questionId: 'hist-q3',
          type: 'SAQ',
          questionText: 'Describe two major causes that led to the French Revolution.',
          simplifiedText: 'What two things caused the French Revolution?',
          options: null,
          correctAnswer: 'Financial crisis from war debts and widespread inequality between social classes were major causes.',
          explanation: 'France was bankrupt from wars, and the common people bore heavy taxes while nobles were exempt.',
          chunkId: 'chunk-2',
          startTime: 95,
          microclipStart: 93,
          microclipEnd: 103,
          timestampLabel: '1:33'
        },
        {
          questionId: 'hist-q4',
          type: 'MCQ',
          questionText: 'Which document declared the rights of citizens during the Revolution?',
          simplifiedText: 'Which paper listed people\'s rights?',
          options: [
            'A. Magna Carta',
            'B. Declaration of the Rights of Man',
            'C. The Communist Manifesto',
            'D. Treaty of Versailles'
          ],
          correctAnswer: 'B. Declaration of the Rights of Man',
          explanation: 'The Declaration of the Rights of Man and of the Citizen was adopted in August 1789.',
          chunkId: 'chunk-3',
          startTime: 140,
          microclipStart: 138,
          microclipEnd: 148,
          timestampLabel: '2:18'
        },
        {
          questionId: 'hist-q5',
          type: 'MCQ',
          questionText: 'Who was the king of France at the start of the Revolution?',
          simplifiedText: 'Who was king when the Revolution started?',
          options: [
            'A. Louis XIV',
            'B. Louis XV',
            'C. Louis XVI',
            'D. Napoleon Bonaparte'
          ],
          correctAnswer: 'C. Louis XVI',
          explanation: 'Louis XVI was the monarch whose reign ended with the Revolution; he was later executed in 1793.',
          chunkId: 'chunk-4',
          startTime: 185,
          microclipStart: 183,
          microclipEnd: 193,
          timestampLabel: '3:03'
        },
        {
          questionId: 'hist-q6',
          type: 'SAQ',
          questionText: 'Explain how the Reign of Terror affected France during the Revolution.',
          simplifiedText: 'What happened during the Reign of Terror?',
          options: null,
          correctAnswer: 'The Reign of Terror was a period of mass executions of perceived enemies of the Revolution.',
          explanation: 'Led by Robespierre, thousands were guillotined in attempts to defend the Revolution from its enemies.',
          chunkId: 'chunk-5',
          startTime: 230,
          microclipStart: 228,
          microclipEnd: 238,
          timestampLabel: '3:48'
        }
      ]
    }
  }
];
