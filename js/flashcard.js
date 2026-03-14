// 플래시 카드 애플리케이션
class FlashcardApp {
    constructor() {
        this.words = [];
        this.filteredWords = [];
        this.currentIndex = 0;
        this.isFlipped = false;
        this.isLoading = false;
        
        // DOM 요소들
        this.elements = {
            flashcard: document.getElementById('flashcard'),
            wordDisplay: document.getElementById('wordDisplay'),
            meaningDisplay: document.getElementById('meaningDisplay'),
            exampleDisplay: document.getElementById('exampleDisplay'),
            difficultyBadge: document.getElementById('difficultyBadge'),
            categoryBadge: document.getElementById('categoryBadge'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText'),
            totalWords: document.getElementById('totalWords'),
            currentPosition: document.getElementById('currentPosition'),
            difficultyFilter: document.getElementById('difficultyFilter'),
            categoryFilter: document.getElementById('categoryFilter'),
            shuffleBtn: document.getElementById('shuffleBtn'),
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            flipBtn: document.getElementById('flipBtn'),
            loading: document.getElementById('loading'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText'),
            retryBtn: document.getElementById('retryBtn')
        };
        
        this.init();
    }
    
    async init() {
        try {
            this.showLoading(true);
            await this.loadWords();
            this.setupEventListeners();
            this.updateDisplay();
            this.showLoading(false);
        } catch (error) {
            this.showError('단어 데이터를 불러오는 중 오류가 발생했습니다.');
            console.error('초기화 오류:', error);
        }
    }
    
    async loadWords() {
        try {
            const response = await fetch('tables/words');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.words = data.data || [];
            this.filteredWords = [...this.words];
            
            if (this.words.length === 0) {
                // 샘플 데이터가 없으면 기본 데이터 생성
                await this.createSampleData();
                // 다시 로드
                const newResponse = await fetch('tables/words');
                const newData = await newResponse.json();
                this.words = newData.data || [];
                this.filteredWords = [...this.words];
            }
            
            this.updateCategoryFilter();
            this.updateStats();
            
        } catch (error) {
            console.error('단어 로드 오류:', error);
            throw error;
        }
    }
    
    async createSampleData() {
        const sampleWords = [
            {
                word: 'Serendipity',
                meaning: '뜻밖의 좋은 일, 행운',
                example: 'Finding this book was pure serendipity.',
                difficulty: 'hard',
                category: '명사'
            },
            {
                word: 'Ephemeral',
                meaning: '일시적인, 덧없는',
                example: 'The beauty of cherry blossoms is ephemeral.',
                difficulty: 'hard',
                category: '형용사'
            },
            {
                word: 'Ubiquitous',
                meaning: '어디에나 있는, 흔한',
                example: 'Smartphones have become ubiquitous in modern society.',
                difficulty: 'medium',
                category: '형용사'
            },
            {
                word: 'Pragmatic',
                meaning: '실용적인, 현실적인',
                example: 'She took a pragmatic approach to solving the problem.',
                difficulty: 'medium',
                category: '형용사'
            },
            {
                word: 'Ameliorate',
                meaning: '개선하다, 향상시키다',
                example: 'The new policy will ameliorate working conditions.',
                difficulty: 'hard',
                category: '동사'
            },
            {
                word: 'Resilient',
                meaning: '회복력 있는, 강인한',
                example: 'Children are often more resilient than adults.',
                difficulty: 'medium',
                category: '형용사'
            },
            {
                word: 'Innovative',
                meaning: '혁신적인, 창의적인',
                example: 'The company is known for its innovative products.',
                difficulty: 'easy',
                category: '형용사'
            },
            {
                word: 'Collaborate',
                meaning: '협력하다, 공동으로 일하다',
                example: 'We need to collaborate to finish this project.',
                difficulty: 'easy',
                category: '동사'
            }
        ];
        
        for (const word of sampleWords) {
            try {
                await fetch('tables/words', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(word)
                });
            } catch (error) {
                console.error('샘플 단어 추가 오류:', error);
            }
        }
    }
    
    setupEventListeners() {
        // 카드 클릭 시 뒤집기
        this.elements.flashcard.addEventListener('click', () => {
            this.flipCard();
        });
        
        // 버튼 이벤트
        this.elements.flipBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.flipCard();
        });
        
        this.elements.prevBtn.addEventListener('click', () => {
            this.navigateCard(-1);
        });
        
        this.elements.nextBtn.addEventListener('click', () => {
            this.navigateCard(1);
        });
        
        this.elements.shuffleBtn.addEventListener('click', () => {
            this.shuffleCards();
        });
        
        // 필터 이벤트
        this.elements.difficultyFilter.addEventListener('change', () => {
            this.applyFilters();
        });
        
        this.elements.categoryFilter.addEventListener('change', () => {
            this.applyFilters();
        });
        
        // 재시도 버튼
        this.elements.retryBtn.addEventListener('click', () => {
            this.init();
        });
        
        // 키보드 네비게이션
        document.addEventListener('keydown', (e) => {
            if (this.isLoading) return;
            
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.navigateCard(-1);
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.navigateCard(1);
                    break;
                case ' ':
                    e.preventDefault();
                    this.flipCard();
                    break;
                case 's':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.shuffleCards();
                    }
                    break;
            }
        });
        
        // 터치 스와이프 지원
        let touchStartX = 0;
        let touchEndX = 0;
        
        this.elements.flashcard.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });
        
        this.elements.flashcard.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            this.handleSwipe();
        });
        
        const handleSwipe = () => {
            if (touchEndX < touchStartX - 50) {
                this.navigateCard(1); // 왼쪽으로 스와이프 - 다음 카드
            }
            if (touchEndX > touchStartX + 50) {
                this.navigateCard(-1); // 오른쪽으로 스와이프 - 이전 카드
            }
        };
        
        this.handleSwipe = handleSwipe;
    }
    
    flipCard() {
        if (this.filteredWords.length === 0) return;
        
        this.isFlipped = !this.isFlipped;
        this.elements.flashcard.classList.toggle('flipped', this.isFlipped);
        
        // 플립 애니메이션을 위한 클래스 추가
        this.elements.flashcard.classList.add('fade-in');
        setTimeout(() => {
            this.elements.flashcard.classList.remove('fade-in');
        }, 500);
    }
    
    navigateCard(direction) {
        if (this.filteredWords.length === 0) return;
        
        const newIndex = this.currentIndex + direction;
        if (newIndex >= 0 && newIndex < this.filteredWords.length) {
            this.currentIndex = newIndex;
            this.isFlipped = false;
            this.elements.flashcard.classList.remove('flipped');
            this.updateDisplay();
        }
    }
    
    shuffleCards() {
        if (this.filteredWords.length <= 1) return;
        
        // 현재 카드를 제외하고 나머지를 섞기
        const currentCard = this.filteredWords[this.currentIndex];
        const otherCards = this.filteredWords.filter((_, index) => index !== this.currentIndex);
        
        // Fisher-Yates 셔플 알고리즘
        for (let i = otherCards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [otherCards[i], otherCards[j]] = [otherCards[j], otherCards[i]];
        }
        
        // 현재 카드를 맨 앞에 배치
        this.filteredWords = [currentCard, ...otherCards];
        this.currentIndex = 0;
        this.isFlipped = false;
        this.elements.flashcard.classList.remove('flipped');
        this.updateDisplay();
        
        // 시각적 피드백
        this.elements.shuffleBtn.style.transform = 'rotate(360deg)';
        setTimeout(() => {
            this.elements.shuffleBtn.style.transform = 'rotate(0deg)';
        }, 300);
    }
    
    applyFilters() {
        const difficultyFilter = this.elements.difficultyFilter.value;
        const categoryFilter = this.elements.categoryFilter.value;
        
        this.filteredWords = this.words.filter(word => {
            const difficultyMatch = !difficultyFilter || word.difficulty === difficultyFilter;
            const categoryMatch = !categoryFilter || word.category === categoryFilter;
            return difficultyMatch && categoryMatch;
        });
        
        this.currentIndex = 0;
        this.isFlipped = false;
        this.elements.flashcard.classList.remove('flipped');
        this.updateDisplay();
        this.updateStats();
    }
    
    updateCategoryFilter() {
        const categories = [...new Set(this.words.map(word => word.category))].filter(Boolean);
        const categoryFilter = this.elements.categoryFilter;
        
        // 기본 옵션 제외하고 나머지 제거
        categoryFilter.innerHTML = '<option value="">전체</option>';
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    }
    
    updateDisplay() {
        if (this.filteredWords.length === 0) {
            this.elements.wordDisplay.textContent = '표시할 단어가 없습니다.';
            this.elements.meaningDisplay.textContent = '';
            this.elements.exampleDisplay.textContent = '';
            this.elements.difficultyBadge.textContent = '';
            this.elements.categoryBadge.textContent = '';
            return;
        }
        
        const currentWord = this.filteredWords[this.currentIndex];
        
        // 단어 표시
        this.elements.wordDisplay.textContent = currentWord.word;
        this.elements.meaningDisplay.textContent = currentWord.meaning;
        
        // 예문 표시 (있는 경우)
        if (currentWord.example) {
            this.elements.exampleDisplay.textContent = `"${currentWord.example}"`;
            this.elements.exampleDisplay.style.display = 'block';
        } else {
            this.elements.exampleDisplay.style.display = 'none';
        }
        
        // 난이도 뱃지
        const difficultyText = {
            easy: '쉬움',
            medium: '보통', 
            hard: '어려움'
        };
        
        this.elements.difficultyBadge.textContent = difficultyText[currentWord.difficulty] || currentWord.difficulty;
        this.elements.difficultyBadge.className = `difficulty-badge ${currentWord.difficulty}`;
        
        // 카테고리 뱃지
        this.elements.categoryBadge.textContent = currentWord.category;
        
        // 진행률 업데이트
        this.updateProgress();
        this.updateNavigationButtons();
    }
    
    updateProgress() {
        if (this.filteredWords.length === 0) {
            this.elements.progressFill.style.width = '0%';
            this.elements.progressText.textContent = '0 / 0';
            return;
        }
        
        const progress = ((this.currentIndex + 1) / this.filteredWords.length) * 100;
        this.elements.progressFill.style.width = `${progress}%`;
        this.elements.progressText.textContent = `${this.currentIndex + 1} / ${this.filteredWords.length}`;
    }
    
    updateStats() {
        const total = this.words.length;
        const filtered = this.filteredWords.length;
        
        this.elements.totalWords.textContent = total;
        this.elements.currentPosition.textContent = this.filteredWords.length > 0 ? this.currentIndex + 1 : 0;
        
        // 버튼 상태 업데이트
        this.updateNavigationButtons();
    }
    
    updateNavigationButtons() {
        const prevBtn = this.elements.prevBtn;
        const nextBtn = this.elements.nextBtn;
        
        prevBtn.disabled = this.currentIndex === 0 || this.filteredWords.length === 0;
        nextBtn.disabled = this.currentIndex >= this.filteredWords.length - 1 || this.filteredWords.length === 0;
    }
    
    showLoading(show) {
        this.isLoading = show;
        this.elements.loading.style.display = show ? 'flex' : 'none';
        document.body.style.overflow = show ? 'hidden' : '';
    }
    
    showError(message) {
        this.showLoading(false);
        this.elements.errorMessage.style.display = 'block';
        this.elements.errorText.textContent = message;
    }
    
    hideError() {
        this.elements.errorMessage.style.display = 'none';
    }
}

// 애플리케이션 초기화
document.addEventListener('DOMContentLoaded', () => {
    new FlashcardApp();
});

// 서비스 워커 등록 (오프라인 지원)
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(error => {
        console.log('서비스 워커 등록 실패:', error);
    });
}