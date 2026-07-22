document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================
    // 0. MOBILE HAMBURGER MENU TOGGLE
    // ==========================================================
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelector('.nav-links');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            hamburger.classList.toggle('active');
            navLinks.classList.toggle('open');
        });

        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navLinks.classList.remove('open');
            });
        });
    }

    // ==========================================================
    // 0b. SCROLL-TRIGGERED FADE-IN ANIMATIONS
    // ==========================================================
    const fadeElements = document.querySelectorAll('.fade-in-up');

    if (fadeElements.length > 0 && 'IntersectionObserver' in window) {
        const fadeObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    fadeObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

        fadeElements.forEach(el => fadeObserver.observe(el));
    } else {
        fadeElements.forEach(el => el.classList.add('visible'));
    }

    // ==========================================================
    // 1. PLAY MOCK AUDIO GUIDES (Runs on program.html)
    // ==========================================================
    window.playMockAudio = (levelId) => {
        const select = document.getElementById(`lang-${levelId}`);
        if (!select) return;

        const langCode = select.value;
        const languages = { en: "English", tw: "Twi", ew: "Ewe", da: "Dagbani", ga: "Ga" };
        const languageName = languages[langCode] || "English";
        alert(`Playing adaptive safety instructions for Level ${levelId.slice(-1)} in ${languageName}...`);
    };

    // ==========================================================
    // 2. PLAY LESSON AUDIO (Runs on education.html)
    // ==========================================================
    window.playLessonAudio = (lessonId) => {
        const select = document.getElementById(`audio-lang-${lessonId}`);
        if (!select) return;

        const langCode = select.value;
        const languages = { en: "English", tw: "Twi", ew: "Ewe", da: "Dagbani", ga: "Ga" };
        const languageName = languages[langCode] || "English";
        alert(`Playing Plain-Language Audio Lesson: ${lessonId.toUpperCase()} safety content is playing in ${languageName}...`);
    };

    // ==========================================================
    // 3. DYNAMIC THERAPIST ADDER (Runs on therapists.html)
    // ==========================================================
    const addTherapistForm = document.getElementById('add-therapist-form');
    const therapistGrid = document.getElementById('therapist-grid');

    if (addTherapistForm && therapistGrid) {
        addTherapistForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const name = document.getElementById('therapist-name').value;
            const role = document.getElementById('therapist-role').value;
            const bio = document.getElementById('therapist-bio').value;
            const photoFile = document.getElementById('therapist-photo').files[0];

            if (photoFile) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const imageUrl = event.target.result;
                    const card = document.createElement('div');
                    card.className = 'therapist-card fade-in-up visible';
                    card.innerHTML = `
                        <img src="${imageUrl}" alt="${name}" class="therapist-img">
                        <div class="therapist-info">
                            <h3>${name}</h3>
                            <span class="badge ot-badge">${role}</span>
                            <p>${bio}</p>
                        </div>
                    `;
                    therapistGrid.appendChild(card);
                    addTherapistForm.reset();
                    alert(`Success: ${name} added to therapeutic roster.`);
                };
                reader.readAsDataURL(photoFile);
            }
        });
    }

    // ==========================================================
    // 4. MOCK APPOINTMENT BOOKING (Runs on booking.html)
    // ==========================================================
    const bookingForm = document.getElementById('booking-form');
    const bookingStatus = document.getElementById('booking-status');

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('book-name').value;
            const type = document.getElementById('specialist-type').value;
            const date = document.getElementById('book-date').value;
            bookingStatus.textContent = `Thank you, ${name}. Request recorded for an ${type} evaluation session on ${date}.`;
            bookingStatus.style.color = "#1565c0";
            bookingForm.reset();
        });
    }

    // ==========================================================
    // 5. UNIFIED ACCOUNT CREATION & PORTAL ROUTING (portal.html)
    // ==========================================================
    const authForm = document.getElementById('auth-form');
    const authGateway = document.getElementById('auth-gateway');
    const therapistVerification = document.getElementById('therapist-verification-screen');
    const therapistPortal = document.getElementById('therapist-portal');
    const clientPortal = document.getElementById('client-portal');
    const caregiverPortal = document.getElementById('caregiver-portal');
    const studentPortal = document.getElementById('student-portal');

    const checkActiveSession = () => {
        if (!authGateway) return;
        try {
            const user = JSON.parse(localStorage.getItem('makos_active_user'));
            if (user) {
                authGateway.classList.add('hidden');
                showPortalDashboard(user.role, user.approved);
            }
        } catch (e) {
            console.warn("Storage is blocked or unavailable.", e);
        }
    };

    const showPortalDashboard = (role, approved) => {
        if (!therapistVerification || !therapistPortal || !clientPortal || !caregiverPortal || !studentPortal) return;

        therapistVerification.classList.add('hidden');
        therapistPortal.classList.add('hidden');
        clientPortal.classList.add('hidden');
        caregiverPortal.classList.add('hidden');
        studentPortal.classList.add('hidden');

        if (role === 'client') {
            clientPortal.classList.remove('hidden');
            loadClientProfile();
            updateDashboardMetrics('client');
        } else if (role === 'caregiver') {
            caregiverPortal.classList.remove('hidden');
            loadCaregiverProfile();
            updateDashboardMetrics('cg');
        } else if (role === 'student') {
            studentPortal.classList.remove('hidden');
        } else if (role === 'therapist') {
            if (approved) {
                therapistPortal.classList.remove('hidden');
                loadTherapistSubmissions();
            } else {
                therapistVerification.classList.remove('hidden');
            }
        }
    };

    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('auth-name').value;
            const email = document.getElementById('auth-email').value;
            const password = document.getElementById('auth-password').value;
            const role = document.getElementById('auth-role').value;

            const userData = {
                name: name,
                email: email,
                password: password,
                role: role,
                approved: (role !== 'therapist')
            };

            try {
                localStorage.setItem('makos_active_user', JSON.stringify(userData));
            } catch (err) {
                console.warn(err);
            }

            authGateway.classList.add('hidden');
            showPortalDashboard(role, userData.approved);
        });
    }

    // ==========================================================
    // 6. THERAPIST CREDENTIAL VERIFICATION
    // ==========================================================
    const verificationForm = document.getElementById('verification-form');
    const verificationProgress = document.getElementById('verification-progress');

    if (verificationForm) {
        verificationForm.addEventListener('submit', (e) => {
            e.preventDefault();
            verificationForm.classList.add('hidden');
            verificationProgress.classList.remove('hidden');

            setTimeout(() => {
                verificationProgress.classList.add('hidden');
                try {
                    const user = JSON.parse(localStorage.getItem('makos_active_user'));
                    if (user) {
                        user.approved = true;
                        localStorage.setItem('makos_active_user', JSON.stringify(user));
                        showPortalDashboard('therapist', true);
                    }
                } catch (e) {
                    showPortalDashboard('therapist', true);
                }
            }, 3000);
        });
    }

    // ==========================================================
    // 7. HABIT METRICS LOGGING SYSTEM (Client & Caregiver)
    // ==========================================================
    const updateDashboardMetrics = (prefix) => {
        try {
            const stats = JSON.parse(localStorage.getItem('makos_habit_stats')) || {
                practices: 12, bottles: 24, streak: 5, co2: 3.2
            };

            const elements = {
                practices: document.getElementById(`${prefix}-metric-practices`),
                bottles: document.getElementById(`${prefix}-metric-bottles`),
                streak: document.getElementById(`${prefix}-metric-streak`),
                co2: document.getElementById(`${prefix}-metric-co2`)
            };

            if (elements.practices) elements.practices.textContent = stats.practices;
            if (elements.bottles) elements.bottles.textContent = stats.bottles;
            if (elements.streak) elements.streak.textContent = `${stats.streak} days`;
            if (elements.co2) elements.co2.textContent = `${stats.co2.toFixed(1)} kg`;
        } catch (e) {
            console.warn(e);
        }
    };

    const handleProgressLogSubmit = (formId, activitySelectId, qtyInputId, prefix) => {
        const form = document.getElementById(formId);
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const qty = parseInt(document.getElementById(qtyInputId).value) || 1;
                let stats = { practices: 12, bottles: 24, streak: 5, co2: 3.2 };
                try {
                    stats = JSON.parse(localStorage.getItem('makos_habit_stats')) || stats;
                    stats.practices += 1;
                    stats.bottles += qty;
                    stats.co2 += (qty * 0.13);
                    stats.streak += 1;
                    localStorage.setItem('makos_habit_stats', JSON.stringify(stats));
                } catch (err) {}
                updateDashboardMetrics(prefix);
                form.reset();
                alert("Activity Logged! Your streak and climate metrics have updated.");
            });
        }
    };

    handleProgressLogSubmit('client-log-form', 'client-log-activity', 'client-log-qty', 'client');
    handleProgressLogSubmit('cg-log-form', 'cg-log-activity', 'cg-log-qty', 'cg');

    // ==========================================================
    // 8. RECORD PROFILE DATA (Client & Caregiver)
    // ==========================================================
    const clProfileForm = document.getElementById('client-profile-form');
    const clSaveStatus = document.getElementById('cl-save-status');

    const loadClientProfile = () => {
        try {
            const savedData = JSON.parse(localStorage.getItem('makos_client_profile_info'));
            if (savedData && document.getElementById('cl-name')) {
                document.getElementById('cl-name').value = savedData.name || '';
                document.getElementById('cl-dob').value = savedData.dob || '';
                document.getElementById('cl-history').value = savedData.history || '';
                document.getElementById('cl-drugs').value = savedData.drugs || '';
            }
        } catch (e) {}
    };

    if (clProfileForm) {
        clProfileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const profile = {
                name: document.getElementById('cl-name').value,
                dob: document.getElementById('cl-dob').value,
                history: document.getElementById('cl-history').value,
                drugs: document.getElementById('cl-drugs').value
            };
            try {
                localStorage.setItem('makos_client_profile_info', JSON.stringify(profile));
            } catch (err) {}
            clSaveStatus.textContent = "Profile synchronized successfully.";
            clSaveStatus.style.color = "#2e7d32";
            setTimeout(() => clSaveStatus.textContent = "", 3000);
        });
    }

    const cgProfileForm = document.getElementById('cg-profile-form');
    const cgSaveStatus = document.getElementById('cg-save-status');

    const loadCaregiverProfile = () => {
        try {
            const savedData = JSON.parse(localStorage.getItem('makos_caregiver_profile_info'));
            if (savedData && document.getElementById('cg-name')) {
                document.getElementById('cg-name').value = savedData.cgName || '';
                document.getElementById('cg-relation').value = savedData.relation || '';
                document.getElementById('cg-patient-name').value = savedData.patientName || '';
                document.getElementById('cg-patient-dob').value = savedData.patientDob || '';
                document.getElementById('cg-stroke').value = savedData.stroke || '';
                document.getElementById('cg-drugs').value = savedData.drugs || '';
            }
        } catch (e) {}
    };

    if (cgProfileForm) {
        cgProfileForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const profile = {
                cgName: document.getElementById('cg-name').value,
                relation: document.getElementById('cg-relation').value,
                patientName: document.getElementById('cg-patient-name').value,
                patientDob: document.getElementById('cg-patient-dob').value,
                stroke: document.getElementById('cg-stroke').value,
                drugs: document.getElementById('cg-drugs').value
            };
            try {
                localStorage.setItem('makos_caregiver_profile_info', JSON.stringify(profile));
            } catch (err) {}
            cgSaveStatus.textContent = "Records securely synchronized.";
            cgSaveStatus.style.color = "#2e7d32";
            setTimeout(() => cgSaveStatus.textContent = "", 3000);
        });
    }

    // ==========================================================
    // 9. BARRIER REPORTING WITH SIMULATED AUDIO RECORDING
    // ==========================================================
    const barrierForm = document.getElementById('barrier-form');
    const barrierStatus = document.getElementById('barrier-status');
    const recordBtn = document.getElementById('record-btn');
    const recordStatus = document.getElementById('record-status');
    let isRecording = false;

    if (recordBtn) {
        recordBtn.addEventListener('click', () => {
            isRecording = !isRecording;
            if (isRecording) {
                recordBtn.textContent = "Stop Recording";
                recordBtn.style.backgroundColor = "#c62828";
                recordStatus.textContent = "Recording Voice Note...";
                recordStatus.classList.add('recording-active');
            } else {
                recordBtn.textContent = "Start Recording";
                recordBtn.style.backgroundColor = "";
                recordStatus.textContent = "Audio note recorded (12 seconds)";
                recordStatus.classList.remove('recording-active');
            }
        });
    }

    if (barrierForm) {
        barrierForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const location = document.getElementById('barrier-location').value;
            barrierStatus.textContent = `Report submitted! The accessibility barrier at "${location}" has been logged for municipal review.`;
            barrierStatus.style.color = "#2e7d32";
            barrierForm.reset();
            if (recordStatus) recordStatus.textContent = "Not Recording";
        });
    }

    // ==========================================================
    // 10. REHAB VIDEO UPLOADS
    // ==========================================================
    const setupUploadTracker = (fileInputId, displayNameId) => {
        const fileInput = document.getElementById(fileInputId);
        const display = document.getElementById(displayNameId);
        if (fileInput && display) {
            fileInput.addEventListener('change', () => {
                if (fileInput.files.length > 0) {
                    display.textContent = `Selected Video: ${fileInput.files[0].name}`;
                } else {
                    display.textContent = "";
                }
            });
        }
    };

    setupUploadTracker('cl-file', 'cl-file-name');
    setupUploadTracker('cg-file', 'cg-file-name');

    const clUploadForm = document.getElementById('cl-upload-form');
    if (clUploadForm) {
        clUploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const file = document.getElementById('cl-file').files[0];
            const progress = document.getElementById('cl-upload-progress');
            const fill = progress.querySelector('.progress-bar-fill');
            const status = document.getElementById('cl-upload-status');

            progress.classList.remove('hidden');
            fill.style.width = '0%';
            status.textContent = "";

            let value = 0;
            const interval = setInterval(() => {
                value += 20;
                fill.style.width = `${value}%`;
                if (value >= 100) {
                    clearInterval(interval);
                    progress.classList.add('hidden');
                    status.textContent = "Performance video uploaded for evaluation.";
                    status.style.color = "#2e7d32";

                    const record = {
                        patient: "Clara Smith",
                        activity: "Level 1: Plastic Bottle Sorting",
                        file: file.name,
                        date: new Date().toLocaleDateString()
                    };
                    try {
                        let records = JSON.parse(localStorage.getItem('therapist_review_queue')) || [];
                        records.push(record);
                        localStorage.setItem('therapist_review_queue', JSON.stringify(records));
                    } catch (err) {}
                    clUploadForm.reset();
                    document.getElementById('cl-file-name').textContent = "";
                }
            }, 300);
        });
    }

    const cgUploadForm = document.getElementById('cg-upload-form');
    if (cgUploadForm) {
        cgUploadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const file = document.getElementById('cg-file').files[0];
            const progress = document.getElementById('cg-upload-progress');
            const fill = progress.querySelector('.progress-bar-fill');
            const status = document.getElementById('cg-upload-status');

            progress.classList.remove('hidden');
            fill.style.width = '0%';
            status.textContent = "";

            let value = 0;
            const interval = setInterval(() => {
                value += 20;
                fill.style.width = `${value}%`;
                if (value >= 100) {
                    clearInterval(interval);
                    progress.classList.add('hidden');
                    status.textContent = "Caregiver-assisted video uploaded.";
                    status.style.color = "#2e7d32";

                    const record = {
                        patient: "Clara Smith (Caregiver Assisted)",
                        activity: "Level 2: Squeezing Plastic Bottles",
                        file: file.name,
                        date: new Date().toLocaleDateString()
                    };
                    try {
                        let records = JSON.parse(localStorage.getItem('therapist_review_queue')) || [];
                        records.push(record);
                        localStorage.setItem('therapist_review_queue', JSON.stringify(records));
                    } catch (err) {}
                    cgUploadForm.reset();
                    document.getElementById('cg-file-name').textContent = "";
                }
            }, 300);
        });
    }

    const loadTherapistSubmissions = () => {
        const grid = document.querySelector('.submission-grid');
        if (!grid) return;
        try {
            const queue = JSON.parse(localStorage.getItem('therapist_review_queue')) || [];
            if (queue.length > 0) {
                grid.innerHTML = "";
                queue.forEach(item => {
                    const div = document.createElement('div');
                    div.className = "patient-card";
                    div.innerHTML = `
                        <h4>Video from ${item.patient}</h4>
                        <p><strong>Exercise:</strong> ${item.activity}</p>
                        <p><strong>File:</strong> ${item.file}</p>
                        <p><strong>Date:</strong> ${item.date}</p>
                    `;
                    grid.appendChild(div);
                });
            }
        } catch (e) {}
    };

    // ==========================================================
    // 11. TAB NAVIGATION HANDLERS
    // ==========================================================
    const portalTabButtons = document.querySelectorAll('.portal-tab-btn');

    if (portalTabButtons.length > 0) {
        portalTabButtons.forEach(button => {
            button.addEventListener('click', () => {
                const parentWrapper = button.closest('.portal-wrapper');
                const tabsInWrapper = parentWrapper.querySelectorAll('.portal-tab-btn');
                const contentsInWrapper = parentWrapper.querySelectorAll('.portal-tab-content');

                tabsInWrapper.forEach(btn => btn.classList.remove('active'));
                contentsInWrapper.forEach(content => content.classList.remove('active'));

                button.classList.add('active');
                const targetTabId = button.getAttribute('data-tab');
                const targetContent = document.getElementById(targetTabId);
                if (targetContent) targetContent.classList.add('active');
            });
        });
    }

    // ==========================================================
    // 12. MOCK OFFLINE USSD/IVR DIALER CONSOLE
    // ==========================================================
    const dialerInput = document.getElementById('dialer-input');
    const phoneIdle = document.getElementById('phone-idle');
    const phoneUssd = document.getElementById('phone-ussd');
    const ussdPrompt = document.getElementById('ussd-prompt');
    const ussdInput = document.getElementById('ussd-input');
    let ussdStep = 0;

    window.pressKey = (key) => {
        if (dialerInput) dialerInput.value += key;
    };

    window.clearKeys = () => {
        if (dialerInput) dialerInput.value = "";
    };

    window.dialNumber = () => {
        const dialStr = dialerInput.value;
        if (!phoneIdle || !phoneUssd) return;

        if (dialStr === "*800#") {
            phoneIdle.classList.add('hidden');
            phoneUssd.classList.remove('hidden');
            ussdPrompt.innerHTML = "MAKOS Climate OT<br>1. Log Plastic Bottling<br>2. Log Litter Collection<br>3. Check My Metrics";
            ussdStep = 1;
        } else if (dialStr.length > 0) {
            alert(`Call Connection: Accessing IVR system instructions in Twi/Ewe/Dagbani/Ga for phone line [${dialStr}].`);
            dialerInput.value = "";
        }
    };

    const cancelUssd = () => {
        if (phoneUssd && phoneIdle) {
            phoneUssd.classList.add('hidden');
            phoneIdle.classList.remove('hidden');
            dialerInput.value = "";
            ussdInput.value = "";
            ussdStep = 0;
        }
    };

    if (document.getElementById('ussd-cancel')) {
        document.getElementById('ussd-cancel').addEventListener('click', cancelUssd);
    }

    if (document.getElementById('ussd-send')) {
        document.getElementById('ussd-send').addEventListener('click', () => {
            const inputVal = ussdInput.value.trim();
            if (!inputVal) return;

            if (ussdStep === 1) {
                if (inputVal === "1") {
                    ussdPrompt.innerHTML = "Enter number of bottles sorted / compressed:";
                    ussdInput.value = "";
                    ussdStep = 2;
                } else if (inputVal === "2") {
                    ussdPrompt.innerHTML = "Enter minutes spent seated collecting litter:";
                    ussdInput.value = "";
                    ussdStep = 3;
                } else if (inputVal === "3") {
                    try {
                        const stats = JSON.parse(localStorage.getItem('makos_habit_stats')) || {
                            practices: 12, bottles: 24, streak: 5, co2: 3.2
                        };
                        ussdPrompt.innerHTML = `Metrics Summary:<br>- Practice count: ${stats.practices}<br>- Bottles: ${stats.bottles}<br>- CO2: ${stats.co2.toFixed(1)}kg<br>Press 0 to exit.`;
                    } catch (e) {
                        ussdPrompt.innerHTML = "Error checking metrics. Press 0 to exit.";
                    }
                    ussdInput.value = "";
                    ussdStep = 4;
                } else {
                    cancelUssd();
                }
            } else if (ussdStep === 2) {
                const bottleCount = parseInt(inputVal) || 0;
                let stats = { practices: 12, bottles: 24, streak: 5, co2: 3.2 };
                try {
                    stats = JSON.parse(localStorage.getItem('makos_habit_stats')) || stats;
                    stats.practices += 1;
                    stats.bottles += bottleCount;
                    stats.co2 += (bottleCount * 0.13);
                    stats.streak += 1;
                    localStorage.setItem('makos_habit_stats', JSON.stringify(stats));
                } catch (err) {}
                ussdPrompt.innerHTML = `Success! Logged ${bottleCount} bottles. Streak: ${stats.streak} days.<br>Press 0 to close.`;
                ussdInput.value = "";
                ussdStep = 4;
                updateDashboardMetrics('client');
                updateDashboardMetrics('cg');
            } else if (ussdStep === 3) {
                const minutesCount = parseInt(inputVal) || 0;
                let stats = { practices: 12, bottles: 24, streak: 5, co2: 3.2 };
                try {
                    stats = JSON.parse(localStorage.getItem('makos_habit_stats')) || stats;
                    stats.practices += 1;
                    stats.streak += 1;
                    localStorage.setItem('makos_habit_stats', JSON.stringify(stats));
                } catch (err) {}
                ussdPrompt.innerHTML = `Success! Logged ${minutesCount} min of seated litter collection.<br>Press 0 to close.`;
                ussdInput.value = "";
                ussdStep = 4;
                updateDashboardMetrics('client');
                updateDashboardMetrics('cg');
            } else if (ussdStep === 4) {
                cancelUssd();
            }
        });
    }

    // ==========================================================
    // 13. LOGOUT SESSION MANAGEMENT
    // ==========================================================
    const logout = () => {
        try {
            localStorage.removeItem('makos_active_user');
        } catch (e) {}
        window.location.reload();
    };

    if (document.getElementById('therapist-logout')) document.getElementById('therapist-logout').addEventListener('click', logout);
    if (document.getElementById('client-logout')) document.getElementById('client-logout').addEventListener('click', logout);
    if (document.getElementById('cg-logout')) document.getElementById('cg-logout').addEventListener('click', logout);
    if (document.getElementById('student-logout')) document.getElementById('student-logout').addEventListener('click', logout);

    // ==========================================================
    // 14. GREENRES VOLUNTEER MATCHMAKING SIMULATION
    // ==========================================================
    const volunteerForm = document.getElementById('volunteer-match-form');
    const matchResults = document.getElementById('match-results');

    if (volunteerForm && matchResults) {
        volunteerForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const region = document.getElementById('vol-region').value;
            const activity = document.getElementById('vol-activity').value;

            matchResults.innerHTML = `<div class="loader"></div><p class="text-center">Scanning local Accra registers...</p>`;

            setTimeout(() => {
                matchResults.innerHTML = `
                    <div class="match-card">
                        <h4>Matching Patient Found in ${region}!</h4>
                        <p style="margin-top: 0.5rem;"><strong>Patient Name:</strong> Kofi Mensah</p>
                        <p><strong>Primary Limitation:</strong> Right-hand hemi-paresis (requires guidance with pincer grip and wrist extensions).</p>
                        <p><strong>Assigned Activity:</strong> ${activity}</p>
                        <p><strong>Location:</strong> Near Accra Central Clinic, ${region}</p>
                        <button class="btn btn-secondary margin-top-2" onclick="assignVolunteerMatch('Kofi Mensah', '${region}')">Confirm Match &amp; Schedule Visit</button>
                    </div>
                `;
            }, 1500);
        });
    }

    window.assignVolunteerMatch = (patientName, region) => {
        alert(`Success! You have been registered as the GreenRes Climate OT Guide for ${patientName} in ${region}. We have sent clinical safety guidelines to your email.`);
    };

    // ==========================================================
    // 15. INTERACTIVE STROKE SAFETY QUIZ (Runs on education.html)
    // ==========================================================
    const quizQuestions = [
        {
            question: "When helping a stroke survivor stand up or reach, which is safest?",
            options: [
                "Pull them gently by their weaker arm.",
                "Assist from their trunk/waist area.",
                "Let them pull on your neck."
            ],
            correct: 1,
            explanation: "Never pull on the weaker arm. It can damage weakened shoulder muscles and cause dislocation."
        },
        {
            question: "How long should a clinical eco-rehab session ideally last to avoid fatigue?",
            options: [
                "45 to 60 minutes.",
                "10 to 15 minutes in brief bursts.",
                "A minimum of 2 continuous hours."
            ],
            correct: 1,
            explanation: "Short, focused sessions are safer because physical fatigue significantly increases the risk of joint strain or falls."
        },
        {
            question: "What neurological quality allows a survivor's brain to relearn physical movements?",
            options: [
                "Joint Spasticity",
                "Hemiparesis Balance",
                "Neuroplasticity"
            ],
            correct: 2,
            explanation: "Neuroplasticity allows healthy brain tissue to take over functions of damaged areas through structured, repetitive exercise."
        }
    ];

    let currentQuestionIndex = 0;
    const qTextBox = document.getElementById('q-text');
    const qOptionsBox = document.getElementById('q-options');
    const quizFeedback = document.getElementById('quiz-feedback');
    const nextQuizBtn = document.getElementById('next-quiz-btn');

    const loadQuizQuestion = () => {
        if (!qTextBox || !qOptionsBox) return;

        qOptionsBox.innerHTML = "";
        quizFeedback.textContent = "";
        if (nextQuizBtn) nextQuizBtn.classList.add('hidden');

        const currentQ = quizQuestions[currentQuestionIndex];
        qTextBox.textContent = currentQ.question;

        currentQ.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = "quiz-opt-btn";
            btn.textContent = option;
            btn.onclick = () => selectQuizOption(index, btn);
            qOptionsBox.appendChild(btn);
        });
    };

    const selectQuizOption = (selectedIndex, clickedBtn) => {
        const currentQ = quizQuestions[currentQuestionIndex];
        const allButtons = qOptionsBox.querySelectorAll('.quiz-opt-btn');
        allButtons.forEach(btn => btn.disabled = true);

        if (selectedIndex === currentQ.correct) {
            clickedBtn.classList.add('quiz-correct');
            quizFeedback.textContent = `Correct! ${currentQ.explanation}`;
            quizFeedback.style.color = "#2e7d32";
        } else {
            clickedBtn.classList.add('quiz-incorrect');
            allButtons[currentQ.correct].classList.add('quiz-correct');
            quizFeedback.textContent = `Incorrect. ${currentQ.explanation}`;
            quizFeedback.style.color = "#c62828";
        }

        if (nextQuizBtn) nextQuizBtn.classList.remove('hidden');
    };

    window.loadNextQuestion = () => {
        currentQuestionIndex++;
        if (currentQuestionIndex >= quizQuestions.length) {
            currentQuestionIndex = 0;
            alert("Quiz Completed! Restarting knowledge check.");
        }
        loadQuizQuestion();
    };

    loadQuizQuestion();

    // ==========================================================
    // 16. OT STUDENT CLINICAL SYLLABUS & CERTIFICATION SYSTEM
    // ==========================================================
    let studentProgress = {
        lec1: false,
        lec2: false,
        lec3: false,
        examPassed: false
    };

    let activeQuizLvl = 1;
    let quizScore = 0;

    const recalcSyllabusProgress = () => {
        let completed = 0;
        if (studentProgress.lec1) completed++;
        if (studentProgress.lec2) completed++;
        if (studentProgress.lec3) completed++;
        if (studentProgress.examPassed) completed++;

        const percent = Math.round((completed / 4) * 100);
        const percentText = document.getElementById('progress-percent');
        const fillBar = document.getElementById('course-progress-fill');

        if (percentText && fillBar) {
            fillBar.style.width = `${percent}%`;
            percentText.textContent = `${percent}%`;
        }

        if (completed === 4) {
            const certCard = document.getElementById('step-certificate');
            const certBtn = document.getElementById('btn-view-certificate');
            if (certCard && certBtn) {
                certCard.classList.remove('disabled');
                certBtn.disabled = false;
            }
        }
    };

    const updateSyllabusProgress = () => {
        recalcSyllabusProgress();

        if (studentProgress.lec1) {
            const nextLec = document.getElementById('step-lec2');
            const nextBtn = document.getElementById('btn-lec2');
            if (nextLec && nextBtn) {
                nextLec.classList.remove('disabled');
                nextBtn.disabled = false;
            }
        }
        if (studentProgress.lec2) {
            const nextLec = document.getElementById('step-lec3');
            const nextBtn = document.getElementById('btn-lec3');
            if (nextLec && nextBtn) {
                nextLec.classList.remove('disabled');
                nextBtn.disabled = false;
            }
        }
        if (studentProgress.lec3) {
            ['step-mod4', 'step-mod5', 'step-mod6', 'step-mod7', 'step-mod8'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('disabled');
            });
        }
    };

    // ==========================================================
    // 17. 30-QUESTION REHABILITATION & CLIMATE MCQ DATABASE
    // ==========================================================
    const courseQuizzes = {
        1: [
            { q: "What is neuroplasticity?", o: ["The brain's ability to heal damaged muscles directly.", "The brain's capacity to reorganize and form new neural connections.", "The resting state of brain cells post-stroke."], c: 1, e: "Neuroplasticity allows healthy brain tissue to take over functions of damaged areas through structured exercise." },
            { q: "How does ecological purpose improve stroke rehabilitation motivation?", o: ["By offering financial incentives.", "By triggering dopamine pathways through meaningful environmental contribution.", "By forcing longer exercise sessions."], c: 1, e: "Dopamine is triggered when tasks have tangible value, reinforcing motor-pattern rewiring." },
            { q: "What stage of stroke recovery focuses on initial limb mobilization?", o: ["The spasticity stage.", "The flaccid stage.", "The coordination stage."], c: 1, e: "During the early flaccid stage, gentle range-of-motion exercises help protect weak joints." },
            { q: "What local language options are provided for non-readers on MAKOS?", o: ["Twi, Ewe, Dagbani, and Ga", "Swahili, Hausa, and Yoruba", "English only"], c: 0, e: "MAKOS offers IVR and audio options in Twi, Ewe, Dagbani, and Ga for universal accessibility." },
            { q: "Which chemical is released when a stroke survivor performs a rewarding ecological task?", o: ["Adrenaline", "Cortisol", "Dopamine"], c: 2, e: "Dopamine encourages neuroplasticity and maintains patient motivation." },
            { q: "What is the primary target group of the GreenRes Hackathon 2026?", o: ["African youth", "Hospital administrators", "International climate scientists"], c: 0, e: "The hackathon focuses on engaging African youth to inspire positive climate behaviors." },
            { q: "How do our adaptive activity guides help survivors with cognitive fatigue?", o: ["By using long academic texts.", "By structuring guides with clear photos, simple steps, and voiceovers.", "By making the exercises highly complex."], c: 1, e: "Simplified visual and audio cues reduce cognitive load." },
            { q: "Why is traditional, repetitive therapy sometimes less effective at home?", o: ["It causes low patient motivation and engagement.", "It requires expensive equipment.", "It has no clinical value."], c: 0, e: "Tedious, repetitive exercises can cause survivors to drop out of home programs." },
            { q: "Approximately how much CO2 does recycling a single plastic bottle save?", o: ["0.13 kg", "5.0 kg", "10.0 kg"], c: 0, e: "Each bottle recycled diverts waste and prevents approximately 130g (0.13kg) of carbon emissions." },
            { q: "Which collaboration supports the GreenRes Hackathon 2026?", o: ["Africa Climate Collaborative, University of Ghana, and Mastercard Foundation", "World Health Organization and United Nations", "Ghana Ministry of Health only"], c: 0, e: "These organizations partner to drive technology-focused climate solutions in Africa." }
        ],
        2: [
            { q: "Why is pulling a survivor's weak arm during mobilization clinically dangerous?", o: ["It slows down activity speed.", "It can damage weakened shoulder muscles and cause subluxation.", "It forces them to use their strong hand."], c: 1, e: "Never pull on a flaccid arm, as the shoulder joint is highly vulnerable to permanent injury." },
            { q: "How does seated bottle squeezing help clinical motor recovery?", o: ["It exercises finger flexors and improves grip strength.", "It reduces body weight.", "It improves cognitive visual fields."], c: 0, e: "Compressing plastic bottles directly works the hand's flexor muscles to rebuild grip." },
            { q: "What modification helps hemiplegic grasp patterns hold tools?", o: ["Using smaller, heavier tools.", "Fitting lightweight foam tube handles on handles.", "Using tools with slick metal surfaces."], c: 1, e: "Foam handles enlarge the grip area, making it easier for weaker hands to hold tools." },
            { q: "What is 'active-assist' in occupational therapy?", o: ["Doing the entire task for the patient.", "Supporting the arm gently while letting the patient use their own active strength.", "Using robotic machinery to move the hand."], c: 1, e: "Active-assist builds strength by letting the patient do as much of the movement as possible." },
            { q: "Why should we screw plastic caps back onto compressed bottles?", o: ["It exercises wrist rotation and bilateral hand coordination.", "It keeps the bottle clean.", "It has no clinical purpose."], c: 0, e: "Gripping and twisting a cap works forearm rotation (pronation and supination)." },
            { q: "What environmental goal is achieved by flattening plastic bottles?", o: ["It reduces waste volume for efficient recycling transport.", "It purifies the plastic.", "It makes the plastic biodegradable."], c: 0, e: "Compacted bottles take up less space, lowering emissions from recycling transport." },
            { q: "Which muscles are primarily targeted during bottle squeezing?", o: ["Biceps and triceps", "Finger flexor and hand muscles", "Deltoids and rotator cuff"], c: 1, e: "This exercise strengthens the muscles responsible for grip and grasp." },
            { q: "What safety step must be checked before beginning gardening therapy?", o: ["The weather forecast.", "The workspace must be clear of tripping hazards and have supportive seating.", "The plant type must be exotic."], c: 1, e: "Seating stability and a clear space prevent accidental falls." },
            { q: "Why do we adapt everyday recycled waste into therapy tools?", o: ["It is low-cost, eco-friendly, and accessible to any household.", "It is a requirement of local laws.", "Medical equipment is illegal to use at home."], c: 0, e: "Using recycled items ensures that any household can participate without expensive gear." },
            { q: "How does energy conservation benefit a stroke survivor during exercises?", o: ["It speeds up muscle growth.", "It prevents fatigue-related joint injuries and falls.", "It burns more calories."], c: 1, e: "Managing energy levels ensures movements remain controlled and safe." }
        ],
        3: [
            { q: "What is the clinical purpose of seated reaching with a bamboo grabber?", o: ["It exercises fine-motor pinch dexterity.", "It strengthens lower extremity calf muscles.", "It triggers core abdominal muscles and builds balance control."], c: 2, e: "Reaching forward sitting unsupported activates the trunk muscles responsible for balance." },
            { q: "Which muscle group is responsible for maintaining seated trunk control?", o: ["Quadriceps and hamstrings", "Abdominals and erector spinae", "Biceps and wrist flexors"], c: 1, e: "Core abdominals and spinal erectors work together to keep the torso upright." },
            { q: "What is the primary purpose of our community barrier reporting tool?", o: ["To log municipal accessibility issues like broken pavements and high curbs.", "To file complaints about neighbors.", "To track local weather patterns."], c: 0, e: "It allows survivors to log physical obstacles, helping build more accessible neighborhoods." },
            { q: "How can community barrier reports be submitted on MAKOS?", o: ["Via email only", "Using text-based messages or simulated voice notes", "By mailing a letter"], c: 1, e: "Our accessible design allows voice or text submissions to support all users." },
            { q: "Why is seated litter collection done with a bamboo grabber instead of by hand?", o: ["To avoid touching germs.", "To extend reach safely without losing trunk balance.", "Because bamboo is stronger than steel."], c: 1, e: "A lightweight grabber extends reach while keeping the user's center of gravity safe." },
            { q: "What community impact does litter collection have?", o: ["It reduces environmental microplastics in urban gardens.", "It lowers municipal taxes.", "It reduces humidity."], c: 0, e: "Removing plastic waste from gardens prevents soil and water contamination." },
            { q: "How does the USSD code (*800#) help caregivers?", o: ["It allows them to log patient activities without internet access.", "It lets them watch clinical video tutorials.", "It sends medicine directly to their home."], c: 0, e: "USSD works on basic mobile phones, letting caregivers save progress logs for free." },
            { q: "How can caregivers protect their own backs when assisting patients?", o: ["By bending at the waist.", "By lifting with their legs and maintaining a neutral spine.", "By lifting as quickly as possible."], c: 1, e: "Safe lifting postures protect caregivers from strain and injury." },
            { q: "Why is community connection vital for stroke survivors?", o: ["It lets them join physical sports leagues.", "It provides peer support, mutual encouragement, and reduces isolation.", "It is required for medical clearance."], c: 1, e: "Shared recovery experiences build strong emotional resilience and mental wellness." },
            { q: "What role do University of Ghana OT Students play in the community matcher?", o: ["They act as volunteer eco-rehab guides for local survivors.", "They perform medical surgeries.", "They collect recycling for profit."], c: 0, e: "Students match with local patients to assist with exercises, driving both rehabilitation and climate action." }
        ]
    };

    let studentActiveQIndex = 0;

    window.startModuleQuiz = (moduleNum) => {
        activeQuizLvl = moduleNum;
        studentActiveQIndex = 0;
        quizScore = 0;

        const consoleBlock = document.getElementById('step-quiz-console');
        const titleBadge = document.getElementById('quiz-console-title');
        
        if (consoleBlock && titleBadge) {
            consoleBlock.classList.remove('hidden');
            consoleBlock.scrollIntoView({ behavior: 'smooth' });
            titleBadge.textContent = `Module ${moduleNum} Exam`;
            loadStudentQuestion();
        }
    };

    const loadStudentQuestion = () => {
        const qText = document.getElementById('student-q-text');
        const qOptions = document.getElementById('student-q-options');
        const counter = document.getElementById('quiz-question-counter');
        const feedback = document.getElementById('student-quiz-feedback');
        const nextBtn = document.getElementById('student-next-q-btn');

        if (!qText || !qOptions) return;

        feedback.textContent = "";
        if (nextBtn) nextBtn.classList.add('hidden');

        const dataset = courseQuizzes[activeQuizLvl];
        if (!dataset) return;
        const activeQ = dataset[studentActiveQIndex];
        if (!activeQ) return;

        counter.textContent = `Question ${studentActiveQIndex + 1} of ${dataset.length}`;
        qText.textContent = activeQ.q;
        qOptions.innerHTML = "";

        activeQ.o.forEach((opt, idx) => {
            const btn = document.createElement('button');
            btn.className = "quiz-opt-btn";
            btn.textContent = opt;
            btn.onclick = () => gradeStudentChoice(idx, btn);
            qOptions.appendChild(btn);
        });
    };

    const gradeStudentChoice = (idx, btnElement) => {
        const dataset = courseQuizzes[activeQuizLvl];
        const activeQ = dataset[studentActiveQIndex];
        const allButtons = document.getElementById('student-q-options').querySelectorAll('.quiz-opt-btn');
        const feedback = document.getElementById('student-quiz-feedback');
        const nextBtn = document.getElementById('student-next-q-btn');

        allButtons.forEach(btn => btn.disabled = true);

        if (idx === activeQ.c) {
            btnElement.classList.add('quiz-correct');
            feedback.textContent = `Correct! ${activeQ.e}`;
            feedback.style.color = "#2e7d32";
            quizScore++;
        } else {
            btnElement.classList.add('quiz-incorrect');
            allButtons[activeQ.c].classList.add('quiz-correct');
            feedback.textContent = `Incorrect. ${activeQ.e}`;
            feedback.style.color = "#c62828";
        }

        if (nextBtn) nextBtn.classList.remove('hidden');
    };

    if (document.getElementById('student-next-q-btn')) {
        document.getElementById('student-next-q-btn').addEventListener('click', () => {
            studentActiveQIndex++;
            const dataset = courseQuizzes[activeQuizLvl];
            if (studentActiveQIndex < dataset.length) {
                loadStudentQuestion();
            } else {
                const consoleBlock = document.getElementById('step-quiz-console');
                alert(`Quiz Finished! You scored ${quizScore}/${dataset.length}.`);

                if (quizScore >= Math.ceil(dataset.length * 0.8)) {
                    if (activeQuizLvl === 1) {
                        studentProgress.lec1 = true;
                        document.getElementById('btn-lec1').textContent = "Passed (Level 1)";
                        document.getElementById('btn-lec1').disabled = true;
                        updateSyllabusProgress();
                        startModuleQuiz(2);
                    } else if (activeQuizLvl === 2) {
                        studentProgress.lec2 = true;
                        document.getElementById('btn-lec2').textContent = "Passed (Level 2)";
                        document.getElementById('btn-lec2').disabled = true;
                        updateSyllabusProgress();
                        startModuleQuiz(3);
                    } else if (activeQuizLvl === 3) {
                        studentProgress.lec3 = true;
                        document.getElementById('btn-lec3').textContent = "Passed (Level 3)";
                        document.getElementById('btn-lec3').disabled = true;
                        studentProgress.examPassed = true;
                        recalcSyllabusProgress();
                        consoleBlock.classList.add('hidden');
                        alert("Certification Achieved! Navigate to your course dashboard to download your certificate.");
                    }
                } else {
                    alert("Score below 80%. Retaking this module's validation exam.");
                    startModuleQuiz(activeQuizLvl);
                }
            }
        });
    }

    // ==========================================================
    // 18. COMMUNITY HUB FORUMS (portal.html)
    // ==========================================================
    const forumForm = document.getElementById('forum-post-form');
    const forumInput = document.getElementById('forum-input');
    const forumThreads = document.getElementById('forum-threads');

    if (forumForm && forumThreads) {
        forumForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = forumInput.value.trim();
            const user = JSON.parse(localStorage.getItem('makos_active_user')) || { name: "OT Student" };

            const postCard = document.createElement('div');
            postCard.className = "forum-post-card";
            postCard.innerHTML = `
                <div class="post-header">
                    <strong>${user.name}</strong>
                    <span class="post-date">Just now</span>
                </div>
                <p>${text}</p>
            `;

            forumThreads.prepend(postCard);
            forumForm.reset();
        });
    }

    // ==========================================================
    // 19. STUDY REMINDER SERVICE (With Real Browser Notifications)
    // ==========================================================
    window.setStudyReminder = () => {
        const select = document.getElementById('reminder-time');
        const status = document.getElementById('reminder-status');
        if (!select || !status) return;

        const seconds = parseInt(select.value);

        if (Notification.permission !== "granted") {
            Notification.requestPermission();
        }

        status.textContent = `Study reminder scheduled! We will alert you in ${seconds} seconds.`;
        status.style.color = "#2e7d32";

        setTimeout(() => {
            status.textContent = "";
            if (Notification.permission === "granted") {
                new Notification("MAKOS Climate OT Reminder", {
                    body: "Time to log back in and continue your clinical training!",
                    icon: "makos_logo.png"
                });
            } else {
                alert("Study Reminder: Time to continue your clinical training on MAKOS Climate OT!");
            }
        }, seconds * 1000);
    };

    // ==========================================================
    // 20. FLOATING AI CHATBOT WIDGET
    // ==========================================================
    const chatbotWidget = document.getElementById('ai-chatbot-widget');
    const chatbotHeader = document.getElementById('chatbot-header');
    const chatbotBody = document.getElementById('chatbot-body');
    const chatbotInput = document.getElementById('chatbot-input');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotSendBtn = document.getElementById('btn-bot-send');

    window.toggleChatbot = () => {
        if (!chatbotBody) return;
        chatbotBody.classList.toggle('hidden');
        const icon = document.getElementById('bot-toggle-icon');
        if (icon) {
            icon.textContent = chatbotBody.classList.contains('hidden') ? "\u25B2" : "\u25BC";
        }
    };

    if (chatbotHeader) {
        chatbotHeader.addEventListener('click', toggleChatbot);
    }

    const appendChatMessage = (sender, text) => {
        if (!chatbotMessages) return;
        const msgDiv = document.createElement('div');
        msgDiv.className = `${sender}-msg msg`;
        msgDiv.textContent = text;
        chatbotMessages.appendChild(msgDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
    };

    const processChatbotInput = (text) => {
        const query = text.toLowerCase();
        let reply = "I am trained in MAKOS Clinical OT and Accra-specific ecological actions. Could you ask about seed sorting, plastic squeezing, balance grabbers, local languages, or the USSD logging code?";

        if (query.includes("seed") || query.includes("sorting")) {
            reply = "Level 1 (Seed Sorting) utilizes micro-pincer grips to build fine motor precision. Exercises should run for 10-15 minutes, preparing seeds for community gardens in Accra.";
        } else if (query.includes("squeez") || query.includes("grip") || query.includes("bottle")) {
            reply = "Level 2 (Squeezing Plastic Bottles) restores grip strength and pronation by squeezing bottles flat and twisting caps, reducing waste volume for recycling trucks.";
        } else if (query.includes("balance") || query.includes("grabber") || query.includes("litter")) {
            reply = "Level 3 (Seated Litter Collection) utilizes a lightweight bamboo grabber to reach forward. This engages the core abdominal and back muscles to rebuild trunk balance safely.";
        } else if (query.includes("ussd") || query.includes("dial")) {
            reply = "Caregivers and survivors can dial *800# from any basic phone to log exercises, metrics, and consistency streaks completely offline without using internet data.";
        } else if (query.includes("twi") || query.includes("ewe") || query.includes("dagbani") || query.includes("ga") || query.includes("language")) {
            reply = "Our Interactive Voice Response (IVR) helpline and Web Player support native dialects including Twi, Ewe, Dagbani, and Ga to assist non-readers and visually impaired users.";
        } else if (query.includes("joint") || query.includes("arm") || query.includes("shoulder") || query.includes("pain") || query.includes("hurt")) {
            reply = "Safety first: Never pull on a survivor's weaker arm. Caregivers must assist from the waist/trunk to protect vulnerable shoulder joints.";
        }

        setTimeout(() => {
            appendChatMessage("bot", reply);
        }, 600);
    };

    if (chatbotSendBtn && chatbotInput) {
        const sendMsg = () => {
            const text = chatbotInput.value.trim();
            if (text) {
                appendChatMessage("user", text);
                chatbotInput.value = "";
                processChatbotInput(text);
            }
        };

        chatbotSendBtn.addEventListener('click', sendMsg);
        chatbotInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') sendMsg();
        });
    }

    // ==========================================================
    // 21. PROGRAM.HTML ACTIVITY DATA & RENDERING
    // ==========================================================
    const activityData = {
        sorting: {
            name: "Plastic Sorting",
            levels: [
                { level: 1, title: "Fine Motor (Basic)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "5 minutes", materials: "10 red bottle caps, 10 blue bottle caps, 2 small bowls", steps: ["Place the 10 red caps and 10 blue caps in a mixed pile.", "Using your thumb and index finger, pick up one cap at a time.", "Sort the caps by colour: red caps in the red bowl, blue caps in the blue bowl.", "Complete all 20 caps. Focus on clean, precise pinching movements."], clinical: "Trains pincer grasp, hand-eye coordination, and visual discrimination.", climate: "Plastic caps are prepared for recycling, reducing plastic waste in landfills and oceans." },
                { level: 2, title: "Fine Motor (Advanced)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "7 minutes", materials: "5 red, 5 blue, 5 green, 5 yellow bottle caps (20 total), 4 small bowls", steps: ["Mix all 20 caps together.", "Using your thumb and index finger, pick up one cap at a time.", "Sort the caps by colour into the 4 bowls: red, blue, green, yellow.", "Complete all 20 caps. Focus on speed and precision."], clinical: "Trains more precise pincer grasp, visual scanning, and categorization skills.", climate: "More plastic caps are prepared for efficient recycling." },
                { level: 3, title: "Grip Strength (Basic)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "10 minutes", materials: "10 empty plastic bottles with caps, collection bin", steps: ["Hold one empty plastic bottle in your recovery hand.", "Squeeze the bottle firmly until it is completely flat.", "Place the flattened bottle in the collection bin.", "Repeat for all 10 bottles.", "Then, twist the caps on and off each bottle 5 times."], clinical: "Builds grip strength, wrist stability, and forearm rotation.", climate: "Flattened bottles take up less space during transport, reducing fuel used in recycling logistics." },
                { level: 4, title: "Grip Strength (Advanced)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "12 minutes", materials: "20 empty plastic bottles with caps, collection bin", steps: ["Hold one empty plastic bottle in your recovery hand.", "Squeeze the bottle firmly until it is completely flat.", "Place the flattened bottle in the collection bin.", "Repeat for all 20 bottles, alternating between your recovery hand and your non-recovery hand.", "Then, twist the caps on and off each bottle 5 times using both hands."], clinical: "Builds sustained grip strength and bilateral hand coordination.", climate: "More flattened bottles prepared for efficient recycling." },
                { level: 5, title: "Balance (Basic)", badge: "Balance", badgeClass: "badge-balance", duration: "10 minutes", materials: "15 plastic bottles, 3 bins placed at different distances, stool", steps: ["Sit on a stool with the 3 bins placed at different distances in front of you.", "Reach forward to pick up one bottle at a time.", "Place the bottle in the bin closest to you. Then reach for the next bin, and the furthest bin.", "Focus on maintaining your sitting balance while reaching in different directions."], clinical: "Trains trunk control, reaching, and weight shifting.", climate: "Bottles are sorted for recycling, supporting the circular economy." },
                { level: 6, title: "Balance (Advanced)", badge: "Balance", badgeClass: "badge-balance", duration: "12 minutes", materials: "20 plastic bottles, 4 bins at different heights, table", steps: ["Stand at a table with 4 bins placed at different heights.", "Reach up, down, forward, and sideways to pick up each bottle and place it in the correct bin.", "Focus on maintaining your standing balance while reaching in all directions."], clinical: "Trains standing balance, dynamic reaching, and postural control.", climate: "Full participation in recycling activities." },
                { level: 7, title: "Cognitive (Basic)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "10 minutes", materials: "5 small bottles, 5 medium bottles, 5 large bottles, 3 coloured bins", steps: ["Look at the 3 coloured bins. Red = small bottles, Blue = medium bottles, Green = large bottles.", "Pick up one bottle at a time and place it in the correct bin.", "Follow the sequence and complete all 15 bottles."], clinical: "Trains attention, sequencing, and following multi-step instructions.", climate: "Bottles are sorted by size for efficient recycling." },
                { level: 8, title: "Cognitive (Advanced)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "15 minutes", materials: "20 mixed plastic items, 4 sorting bins", steps: ["Look at all 20 mixed items. Notice they are different sizes, colours, and types.", "Plan the most efficient way to sort them.", "Execute your plan. Sort all items into the 4 bins.", "Reflect: Was your plan efficient? How could you improve it?"], clinical: "Trains planning, problem-solving, and task organisation.", climate: "Items are sorted correctly for recycling, improving recycling quality." },
                { level: 9, title: "Holistic Integration", badge: "Holistic", badgeClass: "badge-holistic", duration: "20 minutes", materials: "Collection bag, sorting bins, collection bin for flattened bottles", steps: ["Collect 20-30 plastic bottles from around your house or garden.", "Bring them to a central sorting station.", "Sort them by size, colour, and type.", "Flatten each bottle and place it in the collection bin.", "Prepare them for recycling by bagging them."], clinical: "Integrates fine motor, grip strength, balance, and cognitive skills in one functional task.", climate: "Plastic is independently collected, sorted, and prepared for recycling." }
            ]
        },
        gardening: {
            name: "Gardening",
            levels: [
                { level: 1, title: "Fine Motor (Basic)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "5 minutes", materials: "Garden bed or pot, collection bag", steps: ["Go to your garden bed or pot.", "Identify dry leaves, small stones, or debris.", "Pick up one item at a time using your thumb and index finger.", "Place each item in the collection bag.", "Complete 15 items."], clinical: "Trains pincer grasp, hand-eye coordination, and precision.", climate: "Garden is maintained, promoting plant health and CO2 absorption." },
                { level: 2, title: "Fine Motor (Advanced)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "7 minutes", materials: "Small hand fork, garden bed with plants", steps: ["Hold the small hand fork with both hands.", "Gently loosen the soil around 5 plants.", "Use a gentle twisting motion to aerate the soil without damaging roots.", "Focus on using both hands together."], clinical: "Trains bilateral coordination and precision.", climate: "Plants grow better with aerated soil, improving CO2 absorption." },
                { level: 3, title: "Grip Strength (Basic)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "10 minutes", materials: "Small trowel, soil or garden bed", steps: ["Hold the trowel in your recovery hand.", "Dig 10 small holes in the soil.", "Squeeze the handle firmly with each dig.", "Focus on wrist stability and forearm rotation."], clinical: "Builds grip strength, wrist stability, and forearm rotation.", climate: "Soil is prepared for planting, supporting food security and green spaces." },
                { level: 4, title: "Grip Strength (Advanced)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "12 minutes", materials: "Hand rake, garden bed", steps: ["Hold the hand rake with both hands.", "Rake the soil for 10 minutes to prepare it for planting.", "Squeeze the handle firmly while raking.", "Alternate hands to build bilateral coordination."], clinical: "Builds sustained grip strength and bilateral coordination.", climate: "Soil is prepared efficiently for planting." },
                { level: 5, title: "Balance (Basic)", badge: "Balance", badgeClass: "badge-balance", duration: "10 minutes", materials: "Stool, watering can, garden bed", steps: ["Sit on a stool near the garden bed.", "Reach forward to water 5 plants.", "Lean forward, sideways, and across midline to reach different plants.", "Focus on maintaining your sitting balance."], clinical: "Trains trunk control, reaching, and weight shifting.", climate: "Plants are watered and maintained, supporting growth and CO2 absorption." },
                { level: 6, title: "Balance (Advanced)", badge: "Balance", badgeClass: "badge-balance", duration: "12 minutes", materials: "Garden bed, weeding tool or harvesting basket", steps: ["Stand in front of the garden bed.", "Bend down to weed the garden or harvest vegetables.", "Maintain your balance while bending and reaching."], clinical: "Trains standing balance, bending, and postural control.", climate: "Garden is maintained and food is harvested, reducing food transport emissions." },
                { level: 7, title: "Cognitive (Basic)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "10 minutes", materials: "Watering can, weeding tool", steps: ["Follow this gardening sequence: Water the plants, remove weeds, check the soil moisture.", "Complete each step in order.", "Focus on remembering the sequence without prompting."], clinical: "Trains attention, sequencing, and following instructions.", climate: "Garden is maintained correctly, supporting plant health." },
                { level: 8, title: "Cognitive (Advanced)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "15 minutes", materials: "Paper and pen, garden tools", steps: ["Plan a weekly garden maintenance schedule.", "Decide which tasks to do each day.", "Write down your schedule.", "Execute the plan for one day."], clinical: "Trains planning, organisation, and decision-making.", climate: "Garden is managed independently, supporting long-term sustainability." },
                { level: 9, title: "Holistic Integration", badge: "Holistic", badgeClass: "badge-holistic", duration: "25 minutes", materials: "Complete garden tools and materials", steps: ["Plan your garden session.", "Prepare the soil.", "Water the plants.", "Remove weeds.", "Harvest any ready vegetables.", "Clean and store your tools."], clinical: "Integrates fine motor, grip strength, balance, and cognitive skills in one functional task.", climate: "A garden is maintained independently, providing food and absorbing CO2." }
            ]
        },
        planting: {
            name: "Planting",
            levels: [
                { level: 1, title: "Fine Motor (Basic)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "5 minutes", materials: "10 seeds, small pots or seed trays with soil", steps: ["Take one seed at a time.", "Using your thumb and index finger, pick up the seed.", "Place it gently into a small hole in the soil.", "Repeat for all 10 seeds.", "Focus on precise placement."], clinical: "Trains pincer grasp, hand-eye coordination, and precision.", climate: "Trees or plants are grown, absorbing CO2 and providing food or shade." },
                { level: 2, title: "Fine Motor (Advanced)", badge: "Fine Motor", badgeClass: "badge-fine", duration: "7 minutes", materials: "15 seeds, small stick (depth gauge), seed trays", steps: ["Use the small stick to measure the correct planting depth.", "Place each seed at the correct depth.", "Cover with soil gently.", "Use both hands to carefully place and cover each seed."], clinical: "Trains bilateral coordination, precision, and hand-eye coordination.", climate: "More plants are grown correctly, increasing CO2 absorption." },
                { level: 3, title: "Grip Strength (Basic)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "10 minutes", materials: "Small hand trowel, soil or garden bed", steps: ["Hold the trowel in your recovery hand.", "Dig 10 planting holes.", "Squeeze the handle firmly with each dig.", "Focus on wrist stability and forearm rotation."], clinical: "Builds grip strength, wrist stability, and forearm rotation.", climate: "Soil is prepared for planting, supporting reforestation and food security." },
                { level: 4, title: "Grip Strength (Advanced)", badge: "Grip Strength", badgeClass: "badge-grip", duration: "12 minutes", materials: "Larger trowel or small shovel", steps: ["Hold the tool with both hands.", "Dig 15 deeper planting holes.", "Alternate hands to build bilateral coordination.", "Focus on sustained grip force."], clinical: "Builds sustained grip strength and bilateral coordination.", climate: "Larger holes prepared for bigger plants or trees." },
                { level: 5, title: "Balance (Basic)", badge: "Balance", badgeClass: "badge-balance", duration: "10 minutes", materials: "Stool, seeds or seedlings, pots or garden bed", steps: ["Sit on a stool near the planting area.", "Reach forward to plant seeds or seedlings.", "Lean forward, sideways, and across midline.", "Focus on maintaining your sitting balance."], clinical: "Trains trunk control, reaching, and weight shifting.", climate: "Plants are placed in the ground correctly, increasing survival rates." },
                { level: 6, title: "Balance (Advanced)", badge: "Balance", badgeClass: "badge-balance", duration: "12 minutes", materials: "Seedlings or small trees, garden bed", steps: ["Stand in front of the planting area.", "Bend down to plant seedlings or small trees.", "Maintain your balance while bending and placing each plant.", "Plant 15 seedlings or 5 small trees."], clinical: "Trains standing balance, bending, and postural control.", climate: "More plants are placed correctly, restoring ecosystems." },
                { level: 7, title: "Cognitive (Basic)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "10 minutes", materials: "Trowel, seeds or seedlings, watering can", steps: ["Follow this planting sequence: Dig a hole, place the seed, cover with soil, water the plant.", "Complete the sequence for 10 plants.", "Focus on remembering the steps in order."], clinical: "Trains attention, sequencing, and following multi-step instructions.", climate: "Plants are grown properly, increasing survival and CO2 absorption." },
                { level: 8, title: "Cognitive (Advanced)", badge: "Cognitive", badgeClass: "badge-cognitive", duration: "15 minutes", materials: "Garden tools, trees or seedlings, measuring tape", steps: ["Plan where to plant trees for maximum shade and growth.", "Consider spacing, sunlight, and water availability.", "Mark the planting locations.", "Write down your plan.", "Execute the plan by planting 3-5 trees."], clinical: "Trains planning, problem-solving, and task organisation.", climate: "Trees are planted strategically for maximum survival and carbon absorption." },
                { level: 9, title: "Holistic Integration", badge: "Holistic", badgeClass: "badge-holistic", duration: "30 minutes", materials: "Complete planting tools and materials", steps: ["Plan your planting session.", "Prepare the soil.", "Place seeds or seedlings in the holes.", "Cover with soil and water.", "Clean and store your tools.", "Set up a reminder to water the plants daily."], clinical: "Integrates fine motor, grip strength, balance, and cognitive skills in one functional task.", climate: "Trees or plants are grown independently, contributing to reforestation and climate resilience." }
            ]
        }
    };

    const renderLevels = (activityKey) => {
        const display = document.getElementById('levelDisplay');
        if (!display) return;

        if (!activityKey || !activityData[activityKey]) {
            display.innerHTML = `<div class="no-activity"><h3>Select an activity above</h3><p>Choose an activity to see the graded levels and detailed instructions.</p></div>`;
            return;
        }

        const activity = activityData[activityKey];
        let html = `<h2 style="margin-bottom:1rem; font-family:'Plus Jakarta Sans',sans-serif;">${activity.name} &ndash; Graded Activities</h2>`;

        activity.levels.forEach(l => {
            const badgeIcon = l.badge === 'Fine Motor' ? '&#128400;' : l.badge === 'Grip Strength' ? '&#128170;' : l.badge === 'Balance' ? '&#129497;' : l.badge === 'Cognitive' ? '&#129504;' : '&#127775;';
            const instructions = l.steps.map(step => `<li>${step}</li>`).join('');

            html += `
                <div class="level-card">
                    <div class="level-header">
                        <h3>Level ${l.level}: ${l.title}</h3>
                        <span class="level-badge ${l.badgeClass}">${badgeIcon} ${l.badge}</span>
                    </div>
                    <div class="level-meta-grid">
                        <span>Duration: ${l.duration}</span>
                        <span>Materials: ${l.materials}</span>
                    </div>
                    <div style="margin:0.5rem 0; display:flex; flex-wrap:wrap; gap:0.5rem; font-size:0.9rem;">
                        <span style="background:#d4edda; padding:0.2rem 0.8rem; border-radius:20px; color:#155724;">Climate: ${l.climate}</span>
                        <span style="background:#cce5ff; padding:0.2rem 0.8rem; border-radius:20px; color:#004085;">Clinical: ${l.clinical}</span>
                    </div>
                    <div>
                        <strong style="font-size:0.95rem;">Step-by-Step Instructions:</strong>
                        <ul class="level-instructions">${instructions}</ul>
                    </div>
                    <div class="level-audio">
                        <span style="font-size:0.9rem; font-weight:500;">Audio Instructions:</span>
                        <select class="audio-lang-select" id="lang-${activityKey}-l${l.level}">
                            <option value="en">English</option>
                            <option value="tw">Twi</option>
                            <option value="ew">Ewe</option>
                            <option value="da">Dagbani</option>
                            <option value="ga">Ga</option>
                        </select>
                        <button class="btn btn-audio-play btn-small" onclick="playMockAudio('${activityKey}-l${l.level}')">Play</button>
                    </div>
                </div>
            `;
        });

        display.innerHTML = html;
    };

    const activitySelect = document.getElementById('activitySelect');
    if (activitySelect) {
        activitySelect.addEventListener('change', function() {
            renderLevels(this.value);
        });
    }

    // ==========================================================
    // 22. VIEW / HIDE CERTIFICATE
    // ==========================================================
    window.viewCertificate = () => {
        const certDisplay = document.getElementById('certificate-display');
        const user = JSON.parse(localStorage.getItem('makos_active_user'));
        const nameEl = document.getElementById('cert-recipient-name');
        if (certDisplay) certDisplay.classList.remove('hidden');
        if (nameEl && user) nameEl.textContent = user.name.toUpperCase();
        if (certDisplay) certDisplay.scrollIntoView({ behavior: 'smooth' });
    };

    window.hideCertificate = () => {
        const certDisplay = document.getElementById('certificate-display');
        if (certDisplay) certDisplay.classList.add('hidden');
    };

    // ==========================================================
    // INIT: Check for existing session
    // ==========================================================
    checkActiveSession();
});
