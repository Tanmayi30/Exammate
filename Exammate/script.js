        
        class ExamMateBackend {
            constructor() {
                this.users = this.loadUsers();
                this.currentUser = null;
                this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
            }

            loadUsers() {
                const defaultUsers = {
                    'student@exammate.com': {
                        id: 1,
                        name: 'Alex Johnson',
                        email: 'student@exammate.com',
                        password: 'student123',
                        role: 'student',
                        joinDate: '2024-01-15',
                        lastLogin: null,
                        profile: {
                            avatar: 'AJ',
                            subjects: ['Physics', 'Mathematics', 'Chemistry'],
                            year: 'Third Year'
                        }
                    },
                    'teacher@exammate.com': {
                        id: 2,
                        name: 'Dr. Sarah Wilson',
                        email: 'teacher@exammate.com',
                        password: 'teacher123',
                        role: 'teacher',
                        joinDate: '2023-08-20',
                        lastLogin: null,
                        profile: {
                            avatar: 'SW',
                            subjects: ['Physics', 'Electronics'],
                            department: 'Engineering'
                        }
                    },
                    'admin@exammate.com': {
                        id: 3,
                        name: 'Michael Davis',
                        email: 'admin@exammate.com',
                        password: 'admin123',
                        role: 'admin',
                        joinDate: '2023-01-01',
                        lastLogin: null,
                        profile: {
                            avatar: 'MD',
                            permissions: ['all']
                        }
                    }
                };
                
                const savedUsers = JSON.parse(localStorage.getItem('exammate_users') || '{}');
                return { ...defaultUsers, ...savedUsers };
            }

            saveUsers() {
                localStorage.setItem('exammate_users', JSON.stringify(this.users));
            }

            async login(email, password) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        const user = this.users[email];
                        if (user && user.password === password) {
                            user.lastLogin = new Date().toISOString();
                            this.currentUser = user;
                            this.saveUsers();
                            this.saveSession();
                            resolve({
                                success: true,
                                user: {
                                    id: user.id,
                                    name: user.name,
                                    email: user.email,
                                    role: user.role,
                                    profile: user.profile
                                },
                                message: 'Login successful!'
                            });
                        } else {
                            reject({
                                success: false,
                                message: 'Invalid email or password!'
                            });
                        }
                    }, 1000); 
                });
            }

            async register(userData) {
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        if (this.users[userData.email]) {
                            reject({
                                success: false,
                                message: 'User already exists!'
                            });
                        } else if (userData.password !== userData.confirm) {
                            reject({
                                success: false,
                                message: 'Passwords do not match!'
                            });
                        } else {
                            const newUser = {
                                id: Object.keys(this.users).length + 1,
                                name: userData.name,
                                email: userData.email,
                                password: userData.password,
                                role: 'student',
                                joinDate: new Date().toISOString(),
                                lastLogin: null,
                                profile: {
                                    avatar: userData.name.split(' ').map(n => n[0]).join('').toUpperCase(),
                                    subjects: [],
                                    year: 'First Year'
                                }
                            };
                            
                            this.users[userData.email] = newUser;
                            this.saveUsers();
                            
                            resolve({
                                success: true,
                                message: 'Account created successfully! Please login.'
                            });
                        }
                    }, 1200);
                });
            }

            saveSession() {
                const session = {
                    user: this.currentUser,
                    timestamp: Date.now()
                };
                localStorage.setItem('exammate_session', JSON.stringify(session));
            }

            loadSession() {
                const session = JSON.parse(localStorage.getItem('exammate_session') || 'null');
                if (session && (Date.now() - session.timestamp) < this.sessionTimeout) {
                    this.currentUser = session.user;
                    return session.user;
                }
                this.clearSession();
                return null;
            }

            clearSession() {
                localStorage.removeItem('exammate_session');
                this.currentUser = null;
            }

            logout() {
                this.clearSession();
            }

            isLoggedIn() {
                return this.currentUser !== null;
            }
        }

        // Initialize backend
        const backend = new ExamMateBackend();

        
        let currentSection = 'main';
        let currentQuestion = 1;
        let score = 0;
        let isLoginForm = true;

        
        window.addEventListener('DOMContentLoaded', function() {
            const user = backend.loadSession();
            if (user) {
                showDashboard(user);
            } else {
                showLoginPage();
            }
        });

        // Authentication Functions
        function showLoginPage() {
            document.getElementById('login-page').style.display = 'block';
            document.getElementById('dashboard').classList.remove('active');
        }

        function showDashboard(user) {
            document.getElementById('login-page').style.display = 'none';
            document.getElementById('dashboard').classList.add('active');
            
            // Update user profile display
            document.getElementById('user-name').textContent = user.name;
            document.getElementById('user-email').textContent = user.email;
            document.getElementById('user-avatar').textContent = user.profile.avatar;
        }

        function fillDemoUser(userType) {
            const credentials = {
                'student': { email: 'student@exammate.com', password: 'student123' },
                'teacher': { email: 'teacher@exammate.com', password: 'teacher123' },
                'admin': { email: 'admin@exammate.com', password: 'admin123' }
            };
            
            const cred = credentials[userType];
            document.getElementById('email').value = cred.email;
            document.getElementById('password').value = cred.password;
        }

        function toggleForm() {
            const loginForm = document.getElementById('login-form');
            const registerForm = document.getElementById('register-form');
            const toggleText = document.getElementById('toggle-form');
            
            if (isLoginForm) {
                loginForm.style.display = 'none';
                registerForm.style.display = 'block';
                toggleText.textContent = 'Already have an account? Sign in';
                document.querySelector('.login-title').textContent = 'Create Account';
                isLoginForm = false;
            } else {
                loginForm.style.display = 'block';
                registerForm.style.display = 'none';
                toggleText.textContent = "Don't have an account? Sign up";
                document.querySelector('.login-title').textContent = 'ExamMate';
                isLoginForm = true;
            }
            
            hideMessages();
        }

        function showError(message) {
            const errorDiv = document.getElementById('error-message');
            errorDiv.textContent = message;
            errorDiv.style.display = 'block';
            document.getElementById('success-message').style.display = 'none';
        }

        function showSuccess(message) {
            const successDiv = document.getElementById('success-message');
            successDiv.textContent = message;
            successDiv.style.display = 'block';
            document.getElementById('error-message').style.display = 'none';
        }

        function hideMessages() {
            document.getElementById('error-message').style.display = 'none';
            document.getElementById('success-message').style.display = 'none';
        }

        function setButtonLoading(buttonId, loading) {
            const button = document.getElementById(buttonId);
            if (loading) {
                button.textContent = 'Please wait...';
                button.disabled = true;
            } else {
                button.textContent = buttonId === 'login-btn' ? 'Sign In' : 'Create Account';
                button.disabled = false;
            }
        }

        // Login Form Handler
        document.getElementById('login-form').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            hideMessages();
            setButtonLoading('login-btn', true);
            
            try {
                const result = await backend.login(email, password);
                showSuccess(result.message);
                
                setTimeout(() => {
                    showDashboard(result.user);
                }, 1500);
                
            } catch (error) {
                showError(error.message);
            } finally {
                setButtonLoading('login-btn', false);
            }
        });

        // Register Form Handler
        document.getElementById('register-form').addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const userData = {
                name: document.getElementById('reg-name').value,
                email: document.getElementById('reg-email').value,
                password: document.getElementById('reg-password').value,
                confirm: document.getElementById('reg-confirm').value
            };
            
            hideMessages();
            setButtonLoading('register-btn', true);
            
            try {
                const result = await backend.register(userData);
                showSuccess(result.message);
                
                setTimeout(() => {
                    toggleForm();
                    document.getElementById('email').value = userData.email;
                }, 2000);
                
            } catch (error) {
                showError(error.message);
            } finally {
                setButtonLoading('register-btn', false);
            }
        });

        function logout() {
            backend.logout();
            showLoginPage();
            
            // Reset forms
            document.getElementById('login-form').reset();
            document.getElementById('register-form').reset();
            hideMessages();
            
            // Reset dashboard state
            showMainNav();
        }

        
        window.showSection = function(sectionId) {
            if (!backend.isLoggedIn()) {
                showError('Please login to access this section');
                return;
            }
            
            const mainNav = document.getElementById('main-nav');
            mainNav.classList.add('hidden');
            
            const sections = document.querySelectorAll('.section');
            sections.forEach(section => {
                section.classList.remove('active');
            });
            
            const targetSection = document.getElementById(sectionId);
            if (targetSection) {
                targetSection.classList.add('active');
            }
            
            currentSection = sectionId;
        };

        window.showMainNav = function() {
            const sections = document.querySelectorAll('.section');
            sections.forEach(section => {
                section.classList.remove('active');
            });
            
            const mainNav = document.getElementById('main-nav');
            mainNav.classList.remove('hidden');
            
            currentSection = 'main';
        };

        window.togglePapers = function(subject) {
            const paperLists = document.querySelectorAll('.papers-list');
            paperLists.forEach(list => list.classList.remove('active'));
            
            const selectedPapers = document.getElementById(subject + '-papers');
            if (selectedPapers) {
                selectedPapers.classList.add('active');
            }
        };

        window.downloadPaper = function(paperName) {
            if (!backend.isLoggedIn()) {
                alert('Please login to download papers');
                return;
            }
            alert(`Downloading ${paperName}... \n\nNote: This is a demo. In a real application, this would download the actual paper file.`);
        };

        window.sendMessage = function() {
            if (!backend.isLoggedIn()) return;
            
            const input = document.getElementById('user-input');
            const messages = document.getElementById('chat-messages');
            
            if (input.value.trim() === '') return;
            
            const userMessage = document.createElement('div');
            userMessage.className = 'message user-message';
            userMessage.textContent = input.value;
            messages.appendChild(userMessage);
            
            setTimeout(() => {
                const aiMessage = document.createElement('div');
                aiMessage.className = 'message ai-message';
                aiMessage.textContent = getAIResponse(input.value);
                messages.appendChild(aiMessage);
                messages.scrollTop = messages.scrollHeight;
            }, 1000);
            
            input.value = '';
            messages.scrollTop = messages.scrollHeight;
        };

        window.sendDoubt = function() {
            if (!backend.isLoggedIn()) return;
            
            const input = document.getElementById('doubt-input');
            const messages = document.getElementById('doubt-messages');
            
            if (input.value.trim() === '') return;
            
            const userMessage = document.createElement('div');
            userMessage.className = 'message user-message';
            userMessage.textContent = input.value;
            messages.appendChild(userMessage);
            
            setTimeout(() => {
                const aiMessage = document.createElement('div');
                aiMessage.className = 'message ai-message';
                aiMessage.textContent = getDoubtResponse(input.value);
                messages.appendChild(aiMessage);
                messages.scrollTop = messages.scrollHeight;
            }, 1500);
            
            input.value = '';
            messages.scrollTop = messages.scrollHeight;
        };

        window.handleEnter = function(event) {
            if (event.key === 'Enter') {
                sendMessage();
            }
        };

        window.handleDoubtEnter = function(event) {
            if (event.key === 'Enter') {
                sendDoubt();
            }
        };

        window.connectMentor = function(mentorName) {
            if (!backend.isLoggedIn()) {
                alert('Please login to connect with mentors');
                return;
            }
            alert(`Connecting you with ${mentorName}...\n\nIn a real application, this would:\n• Send a connection request\n• Schedule a meeting\n• Start a chat session\n• Show mentor's availability`);
        };

        window.flipCard = function(card) {
            const content = card.querySelector('.card-content h3');
            const answer = card.querySelector('.answer');
            
            if (answer.style.display === 'none') {
                content.style.display = 'none';
                answer.style.display = 'block';
                card.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
                card.style.color = 'white';
            } else {
                content.style.display = 'block';
                answer.style.display = 'none';
                card.style.background = 'white';
                card.style.color = '#333';
            }
        };

        window.selectOption = function(option, isCorrect) {
            const options = option.parentElement.querySelectorAll('.option');
            options.forEach(opt => opt.classList.remove('selected'));
            
            option.classList.add('selected');
            option.parentElement.setAttribute('data-correct', isCorrect);
        };

        window.nextQuestion = function() {
            if (!backend.isLoggedIn()) return;
            
            const selectedOption = document.querySelector('.option.selected');
            if (!selectedOption) {
                alert('Please select an answer first!');
                return;
            }
            
            const isCorrect = selectedOption.parentElement.getAttribute('data-correct') === 'true';
            if (isCorrect) {
                score++;
                alert('Correct! Well done! 🎉');
            } else {
                alert('Incorrect. The correct answer is highlighted.');
                const options = selectedOption.parentElement.querySelectorAll('.option');
                options.forEach(opt => {
                    if (opt.onclick.toString().includes('true')) {
                        opt.style.background = '#48bb78';
                        opt.style.color = 'white';
                    }
                });
            }
            
            currentQuestion++;
            
            if (currentQuestion <= 3) {
                setTimeout(() => {
                    loadQuestion(currentQuestion);
                }, 2000);
            } else {
                setTimeout(() => {
                    showQuizResults();
                }, 2000);
            }
        };

        window.restartQuiz = function() {
            currentQuestion = 1;
            score = 0;
            loadQuestion(1);
        };

    
        function getAIResponse(question) {
            const responses = [
                "That's a great question! Let me explain the concept step by step...",
                "Based on your question, here's what you need to know:",
                "I can help you understand this better. The key points are:",
                "This is an important topic. Let me break it down for you:",
                "Good question! Here's a detailed explanation:"
            ];
            return responses[Math.floor(Math.random() * responses.length)] + " " + 
                   "This is a demo response. In a real application, this would provide detailed, subject-specific answers based on your question.";
        }

        function getDoubtResponse(doubt) {
            return "Thank you for sharing your doubt! I understand you're having trouble with this concept. Let me provide a step-by-step explanation: \n\n1. First, let's understand the basic principle...\n2. Then we'll look at how it applies...\n3. Finally, let's solve a similar example...\n\nThis is a demo response. In the actual application, this would provide comprehensive, personalized explanations.";
        }
        
        function loadQuestion(questionNum) {
            const questions = [
                {
                    question: "What is the speed of light in vacuum?",
                    options: ["a) 3 × 10⁶ m/s", "b) 3 × 10⁸ m/s", "c) 3 × 10¹⁰ m/s", "d) 3 × 10¹² m/s"],
                    correct: 1
                },
                {
                    question: "What is the chemical formula for water?",
                    options: ["a) H₂O₂", "b) H₂O", "c) HO₂", "d) H₃O"],
                    correct: 1
                },
                {
                    question: "What is the derivative of x²?",
                    options: ["a) x", "b) 2x", "c) x²", "d) 2x²"],
                    correct: 1
                }
            ];
            
            const quiz = document.querySelector('.quiz-container');
            const questionData = questions[questionNum - 1];
            
            quiz.innerHTML = `
                <div class="question">
                    <strong>Question ${questionNum}:</strong> ${questionData.question}
                </div>
                <div class="options">
                    ${questionData.options.map((option, index) => 
                        `<div class="option" onclick="selectOption(this, ${index === questionData.correct})">${option}</div>`
                    ).join('')}
                </div>
                <button class="send-btn" onclick="nextQuestion()" style="margin-top: 15px;">
                    ${questionNum === 3 ? 'Finish Quiz' : 'Next Question'}
                </button>
            `;
        }
        
        function showQuizResults() {
            const quiz = document.querySelector('.quiz-container');
            const percentage = Math.round((score / 3) * 100);
            let message = '';
            
            if (percentage >= 80) {
                message = 'Excellent! You have a strong understanding of the concepts! 🌟';
            } else if (percentage >= 60) {
                message = 'Good job! Keep practicing to improve further! 👍';
            } else {
                message = 'Keep studying! Practice makes perfect! 📚';
            }
            
            quiz.innerHTML = `
                <div style="text-align: center; padding: 40px;">
                    <h3>Quiz Completed!</h3>
                    <div style="font-size: 3rem; margin: 20px 0;">🎯</div>
                    <p style="font-size: 1.5rem; margin: 20px 0;">Your Score: ${score}/3 (${percentage}%)</p>
                    <p style="margin: 20px 0;">${message}</p>
                    <button class="send-btn" onclick="restartQuiz()" style="margin: 10px;">Take Quiz Again</button>
                    <button class="back-btn" onclick="showMainNav()" style="margin: 10px;">Back to Home</button>
                </div>
            `;
        }