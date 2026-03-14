// 단어 학습 퀴즈 애플리케이션
class WordQuizApp {
    constructor() {
        this.words = [];
        this.filteredWords = [];
        this.currentSession = null;
        this.currentQuestion = 0;
        this.sessionWords = [];
        this.userAnswers = [];
        this.startTime = null;
        this.currentStartTime = null;
        this.isAnswered = false;
        
        // DOM 요소들
        this.elements = {
            // 화면 전환용
            startScreen: document.getElementById('startScreen'),
            quizScreen: document.getElementById('quizScreen'),
            resultScreen: document.getElementById('resultScreen'),
            historyScreen: document.getElementById('historyScreen'),
            reviewScreen: document.getElementById('reviewScreen'),
            
            // 시작 화면
            totalWordsCount: document.getElementById('totalWordsCount'),
            difficultyFilter: document.getElementById('difficultyFilter'),
            categoryFilter: document.getElementById('categoryFilter'),
            startQuizBtn: document.getElementById('startQuizBtn'),
            
            // 퀴즈 화면
            timerText: document.getElementById('timerText'),
            currentQuestion: document.getElementById('currentQuestion'),
            wordDisplay: document.getElementById('wordDisplay'),
            difficultyBadge: document.getElementById('difficultyBadge'),
            categoryBadge: document.getElementById('categoryBadge'),
            optionsContainer: document.getElementById('optionsContainer'),
            nextBtn: document.getElementById('nextBtn'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText'),
            
            // 결과 화면
            scoreText: document.getElementById('scoreText'),
            correctCount: document.getElementById('correctCount'),
            incorrectCount: document.getElementById('incorrectCount'),
            accuracyText: document.getElementById('accuracyText'),
            durationText: document.getElementById('durationText'),
            reviewBtn: document.getElementById('reviewBtn'),
            restartBtn: document.getElementById('restartBtn'),
            historyBtn: document.getElementById('historyBtn'),
            
            // 기록 화면
            historyList: document.getElementById('historyList'),
            backToStartBtn: document.getElementById('backToStartBtn'),
            
            // 오답 보기
            reviewList: document.getElementById('reviewList'),
            backFromReviewBtn: document.getElementById('backFromReviewBtn'),
            
            // 로딩 및 오류
            loading: document.getElementById('loading'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText'),
            retryBtn: document.getElementById('retryBtn')
        };
        
        console.log('WordQuizApp 초기화 시작...');
        this.init();
    }
    
    async init() {
        try {
            console.log('데이터 초기화 시작...');
            this.showLoading(true);
            await this.loadWords();
            this.setupEventListeners();
            this.updateCategoryFilter();
            this.showStartScreen();
            this.showLoading(false);
            console.log('초기화 완료!');
        } catch (error) {
            console.error('초기화 오류:', error);
            this.showError(`단어 데이터를 불러오는 중 오류가 발생했습니다: ${error.message}`);
        }
    }
    
    async loadWords() {
        console.log('단어 데이터 로드 시작...');
        try {
            console.log('API 요청: GET tables/words');
            const response = await fetch('tables/words');
            console.log('응답 상태:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP 오류! 상태: ${response.status} - ${response.statusText}`);
            }
            
            const data = await response.json();
            console.log('받은 데이터:', data);
            
            this.words = data.data || [];
            this.filteredWords = [...this.words];
            
            console.log(`단어 로드 완료! 총 ${this.words.length}개 단어`);
            
            if (this.words.length === 0) {
                console.log('샘플 데이터 생성 시작...');
                await this.createSampleData();
                console.log('샘플 데이터 생성 완료, 다시 로드...');
                
                // 다시 로드
                const newResponse = await fetch('tables/words');
                const newData = await newResponse.json();
                this.words = newData.data || [];
                this.filteredWords = [...this.words];
                console.log(`샘플 로드 완료! 총 ${this.words.length}개 단어`);
            }
            
            this.elements.totalWordsCount.textContent = this.words.length;
            console.log('단어 데이터 로드 완료!');
            
        } catch (error) {
            console.error('단어 로드 오류:', error);
            throw error;
        }
    }
    
    async createSampleData() {
        console.log('샘플 데이터 생성 중...');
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
            },
            {
                word: 'Extraordinary',
                meaning: '비범한, 놀라운',
                example: 'She has an extraordinary talent.',
                difficulty: 'medium',
                category: '형용사'
            },
            {
                word: 'Meticulous',
                meaning: '꼼꼼한, 세심한',
                example: 'He is meticulous in his work.',
                difficulty: 'hard',
                category: '형용사'
            },
            {
                word: 'Diligent',
                meaning: '성실한, 열심인',
                example: 'She is a diligent student.',
                difficulty: 'easy',
                category: '형용사'
            },
            {
                word: 'Ambiguous',
                meaning: '모호한, 애매한',
                example: 'The instructions were ambiguous.',
                difficulty: 'medium',
                category: '형용사'
            },
            {
                word: 'Serene',
                meaning: '고요한, 평온한',
                example: 'The lake was serene in the morning.',
                difficulty: 'easy',
                category: '형용사'
            },
            {
                word: 'Profound',
                meaning: '심오한, 깊은',
                example: 'The book offers profound insights.',
                difficulty: 'hard',
                category: '형용사'
            },
            {
                word: 'Vibrant',
                meaning: '생기 있는, 활기찬',
                example: 'The city has a vibrant culture.',
                difficulty: 'medium',
                category: '형용사'
            }
        ];
        
        console.log(`${sampleWords.length}개 샘플 단어 생성 중...`);
        
        for (const word of sampleWords) {
            try {
                console.log(`단어 추가: ${word.word}`);
                await fetch('tables/words', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(word)
                });
                console.log(`✓ ${word.word} 추가 완료`);
            } catch (error) {
                console.error(`✗ ${word.word} 추가 실패:`, error);
            }
        }
        
        console.log('샘플 데이터 생성 완료!');
    }
    
    setupEventListeners() {
        console.log('이벤트 리스너 설정 중...');
        
        // 시작 화면
        this.elements.startQuizBtn.addEventListener('click', () => {
            console.log('학습 시작 버튼 클릭');
            this.startQuiz();
        });
        
        // 필터
        this.elements.difficultyFilter.addEventListener('change', () => {
            console.log('난이도 필터 변경:', this.elements.difficultyFilter.value);
            this.applyFilters();
        });
        
        this.elements.categoryFilter.addEventListener('change', () => {
            console.log('카테고리 필터 변경:', this.elements.categoryFilter.value);
            this.applyFilters();
        });
        
        // 다음 버튼
        this.elements.nextBtn.addEventListener('click', () => {
            console.log('다음 버튼 클릭');
            this.nextQuestion();
        });
        
        // 결과 화면
        this.elements.reviewBtn.addEventListener('click', () => {
            this.showReviewScreen();
        });
        
        this.elements.restartBtn.addEventListener('click', () => {
            this.restartQuiz();
        });
        
        this.elements.historyBtn.addEventListener('click', () => {
            this.showHistoryScreen();
        });
        
        // 기록 화면
        this.elements.backToStartBtn.addEventListener('click', () => {
            this.showStartScreen();
        });
        
        // 오답 보기
        this.elements.backFromReviewBtn.addEventListener('click', () => {
            this.showResultScreen();
        });
        
        // 재시도
        this.elements.retryBtn.addEventListener('click', () => {
            console.log('재시도 버튼 클릭');
            this.init();
        });
        
        // 키보드 지원
        document.addEventListener('keydown', (e) => {
            if (this.elements.quizScreen.style.display === 'none') return;
            
            if (this.isAnswered) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.nextQuestion();
                }
            } else {
                if (e.key >= '1' && e.key <= '4') {
                    e.preventDefault();
                    const optionIndex = parseInt(e.key) - 1;
                    this.selectOption(optionIndex);
                }
            }
        });
        
        console.log('이벤트 리스너 설정 완료!');
    }
    
    applyFilters() {
        const difficultyFilter = this.elements.difficultyFilter.value;
        const categoryFilter = this.elements.categoryFilter.value;
        
        console.log('필터 적용:', { difficultyFilter, categoryFilter });
        
        this.filteredWords = this.words.filter(word => {
            const difficultyMatch = !difficultyFilter || word.difficulty === difficultyFilter;
            const categoryMatch = !categoryFilter || word.category === categoryFilter;
            return difficultyMatch && categoryMatch;
        });
        
        console.log(`필터 적용 완료! ${this.filteredWords.length}개 단어`);
        this.elements.totalWordsCount.textContent = this.filteredWords.length;
    }
    
    updateCategoryFilter() {
        console.log('카테고리 필터 업데이트 중...');
        const categories = [...new Set(this.words.map(word => word.category))].filter(Boolean);
        const categoryFilter = this.elements.categoryFilter;
        
        categoryFilter.innerHTML = '<option value="">전체</option>';
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
        
        console.log(`카테고리 필터 업데이트 완료! ${categories.length}개 카테고리`);
    }
    
    async startQuiz() {
        console.log('퀴즈 시작 중...');
        
        if (this.filteredWords.length < 5) {
            alert(`최소 5개의 단어가 필요합니다. 현재 ${this.filteredWords.length}개 단어만 있습니다. 필터를 조정해주세요.`);
            return;
        }
        
        // 5개 단어 랜덤 선택
        this.sessionWords = this.getRandomWords(5);
        this.currentQuestion = 0;
        this.userAnswers = [];
        this.startTime = Date.now();
        this.currentStartTime = Date.now();
        this.isAnswered = false;
        
        console.log(`선택된 단어: ${this.sessionWords.map(w => w.word).join(', ')}`);
        
        // 세션 시작 기록
        this.currentSession = {
            session_name: `학습 세션 ${new Date().toLocaleDateString()}`,
            total_questions: 5,
            correct_answers: 0,
            score: 0,
            start_time: new Date().toISOString()
        };
        
        this.showQuizScreen();
        this.displayQuestion();
        this.startTimer();
        
        console.log('퀴즈 시작 완료!');
    }
    
    getRandomWords(count) {
        const shuffled = [...this.filteredWords].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    }
    
    displayQuestion() {
        if (this.currentQuestion >= this.sessionWords.length) {
            this.finishQuiz();
            return;
        }
        
        const currentWord = this.sessionWords[this.currentQuestion];
        this.isAnswered = false;
        this.currentStartTime = Date.now();
        
        console.log(`문제 ${this.currentQuestion + 1}: ${currentWord.word}`);
        
        // UI 업데이트
        this.elements.wordDisplay.textContent = currentWord.word;
        this.elements.difficultyBadge.textContent = this.getDifficultyText(currentWord.difficulty);
        this.elements.difficultyBadge.className = `difficulty-badge ${currentWord.difficulty}`;
        this.elements.categoryBadge.textContent = currentWord.category;
        this.elements.currentQuestion.textContent = this.currentQuestion + 1;
        
        // 진행률 업데이트
        const progress = ((this.currentQuestion) / this.sessionWords.length) * 100;
        this.elements.progressFill.style.width = `${progress}%`;
        this.elements.progressText.textContent = `${this.currentQuestion} / ${this.sessionWords.length}`;
        
        // 보기 생성
        this.generateOptions(currentWord);
        
        // 다음 버튼 비활성화
        this.elements.nextBtn.disabled = true;
        this.isAnswered = false;  // 중복 클릭 방지 플래그 초기화
    }
    
    generateOptions(currentWord) {
        // 정답 포함 4개의 보기 생성
        const options = [currentWord.meaning];
        
        // 다른 단어들에서 오답 선택
        const otherWords = this.words.filter(word => word.id !== currentWord.id);
        const wrongAnswers = [];
        
        for (let i = 0; i < 3 && wrongAnswers.length < 3; i++) {
            const randomWord = otherWords[Math.floor(Math.random() * otherWords.length)];
            if (!wrongAnswers.includes(randomWord.meaning)) {
                wrongAnswers.push(randomWord.meaning);
            }
        }
        
        options.push(...wrongAnswers);
        
        // 보기 섞기
        const shuffledOptions = this.shuffleArray(options);
        
        console.log('보기:', shuffledOptions);
        
        // 보기 버튼 업데이트
        const optionButtons = this.elements.optionsContainer.querySelectorAll('.option-btn');
        optionButtons.forEach((button, index) => {
            const optionText = button.querySelector('.option-text');
            optionText.textContent = shuffledOptions[index];
            button.className = 'option-btn';
            button.disabled = false;
            button.onclick = () => this.selectOption(index);
            button.setAttribute('data-option', index);
        });
    }
    
    selectOption(optionIndex) {
        console.log(`답안 선택 시도: ${optionIndex}, isAnswered: ${this.isAnswered}`);
        
        if (this.isAnswered) {
            console.log('이미 답변했으므로 무시');
            return;
        }
        
        this.isAnswered = true;
        console.log('답안 처리 시작');
        
        // 정답 확인
        const isCorrect = selectedAnswer === currentWord.meaning;
        console.log(`정답 여부: ${isCorrect}`);
        
        // 시각적 피드백
        optionButtons.forEach((button, index) => {
            const buttonAnswer = button.querySelector('.option-text').textContent;
            if (buttonAnswer === currentWord.meaning) {
                button.classList.add('correct');
            } else if (index === optionIndex && !isCorrect) {
                button.classList.add('incorrect');
            }
            button.disabled = true;
        });
        
        // 답안 기록
        const answerRecord = {
            word_id: currentWord.id || '',
            word: currentWord.word || '',
            selected_answer: selectedAnswer,
            is_correct: isCorrect,
            question_number: this.currentQuestion + 1,
            time_spent: Math.floor((Date.now() - this.currentStartTime) / 1000),
            options: Array.from(optionButtons).map(btn => btn.querySelector('.option-text').textContent)
        };
        
        console.log(`답안 기록:`, answerRecord);
        this.userAnswers.push(answerRecord);
        
        // 다음 버튼 활성화
        this.elements.nextBtn.disabled = false;
        
        // 진행률 업데이트
        const progress = ((this.currentQuestion + 1) / this.sessionWords.length) * 100;
        this.elements.progressFill.style.width = `${progress}%`;
        this.elements.progressText.textContent = `${this.currentQuestion + 1} / ${this.sessionWords.length}`;
    }
    
    nextQuestion() {
        console.log('다음 문제로... (현재 문제 번호:', this.currentQuestion + 1, ')');
        this.currentQuestion++;
        if (this.currentQuestion < this.sessionWords.length) {
            console.log('다음 문제 표시:', this.currentQuestion + 1);
            this.displayQuestion();
        } else {
            console.log('모든 문제 완료! 퀴즈 종료');
            this.finishQuiz();
        }
    }
    
    async finishQuiz() {
        console.log('=== 퀴즈 완료 시작 ===');
        this.stopTimer();
        
        // 세션 결과 계산 - 안전하게 계산
        console.log('결과 계산 시작:', {
            sessionWords: this.sessionWords ? this.sessionWords.length : 'undefined',
            userAnswers: this.userAnswers ? this.userAnswers.length : 'undefined',
            startTime: this.startTime
        });
        
        const totalQuestions = this.sessionWords && this.sessionWords.length ? this.sessionWords.length : 5;
        const correctAnswers = this.userAnswers && Array.isArray(this.userAnswers) 
            ? this.userAnswers.filter(answer => answer && answer.is_correct === true).length 
            : 0;
        const score = totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
        const duration = this.startTime ? Math.floor((Date.now() - this.startTime) / 1000) : 0;
        
        console.log(`계산된 결과: ${score}점, 정답: ${correctAnswers}/${totalQuestions}, 시간: ${duration}초`);
        console.log('userAnswers 상세:', JSON.stringify(this.userAnswers, null, 2));
        console.log('sessionWords:', this.sessionWords);
        console.log('startTime:', this.startTime);
        console.log('totalQuestions:', totalQuestions);
        console.log('correctAnswers:', correctAnswers);
        
        // currentSession이 없으면 생성
        if (!this.currentSession) {
            this.currentSession = {
                session_name: `학습 세션 ${new Date().toLocaleDateString()}`,
                total_questions: totalQuestions,
                correct_answers: 0,
                score: 0,
                start_time: new Date().toISOString()
            };
        }
        
        this.currentSession.correct_answers = correctAnswers;
        this.currentSession.score = score;
        this.currentSession.end_time = new Date().toISOString();
        this.currentSession.duration = duration;
        
        console.log('currentSession:', this.currentSession);
        
        try {
            // 세션 저장
            console.log('세션 저장 중...');
            const sessionResponse = await fetch('tables/quiz_sessions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(this.currentSession)
            });
            
            const savedSession = await sessionResponse.json();
            console.log('세션 저장 완료:', savedSession.id);
            
            // 답안 기록 저장
            console.log('답안 기록 저장 중...');
            for (const answer of this.userAnswers) {
                answer.session_id = savedSession.id;
                await fetch('tables/quiz_scores', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(answer)
                });
            }
            console.log('결과 화면 표시 직전:', { score, correctAnswers, duration });
            this.showResultScreen(score, correctAnswers, duration);
            
        } catch (error) {
            console.error('결과 저장 오류:', error);
            // 에러가 발생해도 결과는 표시되어야 함
            console.log('에러 발생 시에도 결과 화면 표시:', { score, correctAnswers, duration });
            this.showResultScreen(score, correctAnswers, duration);
        }
    }
    
    showResultScreen(score, correctAnswers, duration) {
        console.log('=== 결과 화면 표시 시작 ===', { score, correctAnswers, duration });
        
        // 매개변수 검증
        if (typeof score !== 'number' || isNaN(score)) {
            console.warn('점수가 유효하지 않습니다. 기본값 0으로 설정');
            score = 0;
        }
        if (typeof correctAnswers !== 'number' || isNaN(correctAnswers)) {
            console.warn('정답 수가 유효하지 않습니다. 기본값 0으로 설정');
            correctAnswers = 0;
        }
        if (typeof duration !== 'number' || isNaN(duration)) {
            console.warn('소요시간이 유효하지 않습니다. 기본값 0으로 설정');
            duration = 0;
        }
        
        try {
            this.hideAllScreens();
            this.elements.resultScreen.style.display = 'block';
            
            // 결과 데이터 검증 및 기본값 설정
            const finalScore = (typeof score === 'number' && !isNaN(score)) ? score : 0;
            const finalCorrectAnswers = (typeof correctAnswers === 'number' && !isNaN(correctAnswers)) ? correctAnswers : 0;
            const finalDuration = (typeof duration === 'number' && !isNaN(duration)) ? duration : 0;
            const totalQuestions = this.sessionWords && this.sessionWords.length ? this.sessionWords.length : 5;
            const incorrectAnswers = totalQuestions - finalCorrectAnswers;
            const accuracy = totalQuestions > 0 ? Math.round((finalCorrectAnswers / totalQuestions) * 100) : 0;
            
            console.log('계산된 결과:', { 
                finalScore, 
                finalCorrectAnswers, 
                incorrectAnswers, 
                accuracy, 
                finalDuration,
                totalQuestions 
            });
            
            // DOM 요소 존재 확인 및 텍스트 설정
            const elements = [
                { el: this.elements.scoreText, value: finalScore, name: 'scoreText' },
                { el: this.elements.correctCount, value: finalCorrectAnswers, name: 'correctCount' },
                { el: this.elements.incorrectCount, value: incorrectAnswers, name: 'incorrectCount' },
                { el: this.elements.accuracyText, value: `${accuracy}%`, name: 'accuracyText' },
                { el: this.elements.durationText, value: this.formatTime(finalDuration), name: 'durationText' }
            ];
            
            // 각 요소에 대한 상세한 디버깅
            elements.forEach(({ el, value, name }) => {
                if (el) {
                    console.log(`${name} 설정:`, value);
                    el.textContent = value;
                } else {
                    console.error(`${name} 요소를 찾을 수 없습니다.`);
                }
            });
            
            console.log('결과 화면 표시 완료!');
            
        } catch (error) {
            console.error('결과 화면 표시 중 오류:', error);
            this.showError('결과를 표시하는 중 오류가 발생했습니다.');
        }
    }
    
    showReviewScreen() {
        console.log('오답 보기 화면 표시');
        this.hideAllScreens();
        this.elements.reviewScreen.style.display = 'block';
        
        const incorrectAnswers = this.userAnswers.filter(answer => !answer.is_correct);
        const reviewList = this.elements.reviewList;
        
        reviewList.innerHTML = '';
        
        if (incorrectAnswers.length === 0) {
            reviewList.innerHTML = '<p class="no-mistakes">🎉 틀린 문제가 없습니다! 축하합니다!</p>';
            return;
        }
        
        console.log(`오답 ${incorrectAnswers.length}개 표시`);
        
        incorrectAnswers.forEach((answer, index) => {
            const reviewItem = document.createElement('div');
            reviewItem.className = 'review-item';
            reviewItem.innerHTML = `
                <div class="review-header">
                    <span class="review-number">문제 ${answer.question_number}</span>
                    <span class="review-word">${answer.word}</span>
                </div>
                <div class="review-content">
                    <div class="review-section">
                        <strong>내 답:</strong> <span class="incorrect-text">${answer.selected_answer}</span>
                    </div>
                    <div class="review-section">
                        <strong>정답:</strong> <span class="correct-text">${this.getCorrectAnswer(answer.word)}</span>
                    </div>
                </div>
            `;
            reviewList.appendChild(reviewItem);
        });
    }
    
    getCorrectAnswer(word) {
        const wordData = this.sessionWords.find(w => w.word === word);
        return wordData ? wordData.meaning : '';
    }
    
    async showHistoryScreen() {
        console.log('기록 화면 표시');
        this.hideAllScreens();
        this.elements.historyScreen.style.display = 'block';
        
        try {
            console.log('기록 데이터 로드 중...');
            const response = await fetch('tables/quiz_sessions?sort=start_time&limit=20');
            const data = await response.json();
            const sessions = data.data || [];
            
            console.log(`총 ${sessions.length}개 학습 기록 발견`);
            
            const historyList = this.elements.historyList;
            historyList.innerHTML = '';
            
            if (sessions.length === 0) {
                historyList.innerHTML = '<p class="no-history">아직 학습 기록이 없습니다.</p>';
                return;
            }
            
            sessions.reverse().forEach((session, index) => {
                const historyItem = document.createElement('div');
                historyItem.className = 'history-item';
                
                const date = new Date(session.start_time);
                const dateStr = date.toLocaleDateString('ko-KR');
                const timeStr = date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
                
                historyItem.innerHTML = `
                    <div class="history-header">
                        <span class="history-date">${dateStr} ${timeStr}</span>
                        <span class="history-score">${session.score}점</span>
                    </div>
                    <div class="history-details">
                        <span>정답: ${session.correct_answers}/${session.total_questions}</span>
                        <span>소요시간: ${this.formatTime(session.duration)}</span>
                    </div>
                `;
                
                historyList.appendChild(historyItem);
            });
            
            console.log('기록 화면 로드 완료!');
            
        } catch (error) {
            console.error('기록 로드 오류:', error);
            this.elements.historyList.innerHTML = '<p class="error-text">기록을 불러올 수 없습니다.</p>';
        }
    }
    
    restartQuiz() {
        console.log('퀴즈 재시작');
        this.startQuiz();
    }
    
    showStartScreen() {
        console.log('시작 화면 표시');
        this.hideAllScreens();
        this.elements.startScreen.style.display = 'block';
    }
    
    showQuizScreen() {
        console.log('퀴즈 화면 표시');
        this.hideAllScreens();
        this.elements.quizScreen.style.display = 'block';
    }
    
    showResultScreen() {
        console.log('결과 화면 표시');
        this.hideAllScreens();
        this.elements.resultScreen.style.display = 'block';
    }
    
    hideAllScreens() {
        const screens = ['startScreen', 'quizScreen', 'resultScreen', 'historyScreen', 'reviewScreen'];
        screens.forEach(screen => {
            const element = this.elements[screen];
            if (element) element.style.display = 'none';
        });
    }
    
    startTimer() {
        console.log('타이머 시작');
        this.timerInterval = setInterval(() => {
            const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
            this.elements.timerText.textContent = this.formatTime(elapsed);
        }, 1000);
    }
    
    stopTimer() {
        if (this.timerInterval) {
            console.log('타이머 정지');
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    getDifficultyText(difficulty) {
        const texts = {
            easy: '쉬움',
            medium: '보통',
            hard: '어려움'
        };
        return texts[difficulty] || difficulty;
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }
    
    showLoading(show) {
        this.isLoading = show;
        this.elements.loading.style.display = show ? 'flex' : 'none';
        document.body.style.overflow = show ? 'hidden' : '';
        console.log(`로딩 상태: ${show ? '표시' : '숨김'}`);
    }
    
    showError(message) {
        console.error('오류 표시:', message);
        this.showLoading(false);
        this.elements.errorMessage.style.display = 'block';
        this.elements.errorText.textContent = message;
    }
}

// 애플리케이션 초기화
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM 로드 완료, 애플리케이션 초기화 시작...');
    new WordQuizApp();
});