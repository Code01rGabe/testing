/**
 * Reusable module completion system for KnowVa learning modules
 * - Dynamically extracts module ID from URL
 * - Shows a beautiful completion modal
 * - Redirects to /courses after completion
 */

console.log('✅ module-completion.js loaded successfully');

// Global state to prevent duplicate submissions
let isProcessingCompletion = false;

// Global function to handle module completion
window.completeModuleHandler = async function() {
    console.log('🎯 Complete module handler triggered');
    
    // Prevent duplicate submissions
    if (isProcessingCompletion) {
        console.log('⏳ Completion already in progress, ignoring duplicate click');
        return;
    }
    
    isProcessingCompletion = true;

    // Extract module ID from URL (e.g., /cs101 => cs101, /art102 => art102)
    const pathname = window.location.pathname.toLowerCase();
    const match = pathname.match(/\/(art|chem|cs|it|phy|bio)(\d{3})/);
    const moduleId = match ? (match[1] + match[2]).toUpperCase() : 'UNKNOWN';

    console.log('📝 Module ID extracted:', moduleId);

    try {
        // Disable button to prevent double-submission
        const button = this;
        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Processing...';
        
        // Try to get score and percentage from window (set by quiz)
        let score = (typeof window.score === 'number') ? window.score : 0;
        let totalQuestions = window.quizQuestions ? window.quizQuestions.length : 0;
        let percentage = totalQuestions ? Math.round((score / totalQuestions) * 100) : 0;
        
        console.log('📊 Quiz results:', { score, totalQuestions, percentage });
        
        // Fallback: Try to get from quiz results if available
        if ((percentage === 0 || isNaN(percentage)) && window.quizResults) {
            score = window.quizResults.score || score || 0;
            totalQuestions = window.quizResults.total || totalQuestions || 0;
            percentage = totalQuestions ? Math.round((score / totalQuestions) * 100) : 0;
        }

        // Send module completion along with quiz results so server can award badges
        console.log('📤 Sending completion request for module:', moduleId.toLowerCase());
        const res = await fetch('/api/complete-module', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({ 
                moduleId: moduleId.toLowerCase(), 
                score, 
                totalQuestions 
            })
        });
        
        const data = await res.json();
        console.log('📥 Server response:', data);
        
        if (res.ok) {
            // data may include newlyGranted badges
            const newlyGranted = data.newlyGranted || [];
            const totalPoints = data.points || 1000;
            
            // If server indicates this module was already completed, show an informational modal
            if (data.alreadyCompleted) {
                console.log('ℹ️ Module already completed');
                showAlreadyCompletedModal(totalPoints, data.completedModules || []);
                return;
            }

            // Server returns awarded (module points) and badgePoints (points from badges)
            const awardedModule = typeof data.awarded === 'number' ? data.awarded : undefined;
            const badgePoints = typeof data.badgePoints === 'number' ? data.badgePoints : 0;
            const awardedTotal = (typeof awardedModule === 'number') ? (awardedModule + badgePoints) : undefined;
            
            console.log('🎉 Showing completion modal');
            showCompletionModal(totalPoints, score, percentage, totalQuestions, newlyGranted, awardedTotal);
        } else {
            console.error('❌ Server error:', data.error);
            showErrorModal(data.error || 'Error completing module');
            // Re-enable button on error
            button.disabled = false;
            button.textContent = originalText;
            isProcessingCompletion = false;
        }
    /**
     * Reusable module completion system for KnowVa learning modules
     * - Dynamically extracts module ID from URL
     * - Shows a beautiful completion modal
     * - Redirects to /courses after completion
     */

    console.log('✅ module-completion.js loaded successfully');

    // Global state to prevent duplicate submissions
    let isProcessingCompletion = false;

    // Global function to handle module completion
    window.completeModuleHandler = async function() {
        console.log('🎯 Complete module handler triggered');
    
        // Prevent duplicate submissions
        if (isProcessingCompletion) {
            console.log('⏳ Completion already in progress, ignoring duplicate click');
            return;
        }
    
        isProcessingCompletion = true;

        // Extract module ID from URL (e.g., /cs101 => cs101, /art102 => art102)
        const pathname = window.location.pathname.toLowerCase();
        const match = pathname.match(/\/(art|chem|cs|it|phy|bio)(\d{3})/);
        const moduleId = match ? (match[1] + match[2]).toUpperCase() : 'UNKNOWN';

        console.log('📝 Module ID extracted:', moduleId);

        try {
            // Disable button to prevent double-submission
            const button = this;
            const originalText = button.textContent;
            button.disabled = true;
            button.textContent = 'Processing...';
        
            // Try to get score and percentage from window (set by quiz)
            let score = (typeof window.score === 'number') ? window.score : 0;
            let totalQuestions = window.quizQuestions ? window.quizQuestions.length : 0;
            let percentage = totalQuestions ? Math.round((score / totalQuestions) * 100) : 0;
        
            console.log('📊 Quiz results:', { score, totalQuestions, percentage });
        
            // Fallback: Try to get from quiz results if available
            if ((percentage === 0 || isNaN(percentage)) && window.quizResults) {
                score = window.quizResults.score || score || 0;
                totalQuestions = window.quizResults.total || totalQuestions || 0;
                percentage = totalQuestions ? Math.round((score / totalQuestions) * 100) : 0;
            }

            // Send module completion along with quiz results so server can award badges
            console.log('📤 Sending completion request for module:', moduleId.toLowerCase());
            const res = await fetch('/api/complete-module', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ 
                    moduleId: moduleId.toLowerCase(), 
                    score, 
                    totalQuestions 
                })
            });
        
            const data = await res.json();
            console.log('📥 Server response:', data);
        
            if (res.ok) {
                // data may include newlyGranted badges
                const newlyGranted = data.newlyGranted || [];
                const totalPoints = data.points || 1000;
            
                // If server indicates this module was already completed, show an informational modal
                if (data.alreadyCompleted) {
                    console.log('ℹ️ Module already completed');
                    showAlreadyCompletedModal(totalPoints, data.completedModules || []);
                    return;
                }

                // Server returns awarded (module points) and badgePoints (points from badges)
                const awardedModule = typeof data.awarded === 'number' ? data.awarded : undefined;
                const badgePoints = typeof data.badgePoints === 'number' ? data.badgePoints : 0;
                const awardedTotal = (typeof awardedModule === 'number') ? (awardedModule + badgePoints) : undefined;
            
                console.log('🎉 Showing completion modal');
                showCompletionModal(totalPoints, score, percentage, totalQuestions, newlyGranted, awardedTotal);
            } else {
                console.error('❌ Server error:', data.error);
                showErrorModal(data.error || 'Error completing module');
                // Re-enable button on error
                button.disabled = false;
                button.textContent = originalText;
                isProcessingCompletion = false;
            }
        } catch (err) {
            console.error('❌ Network error:', err);
            showErrorModal('Failed to complete module. Please check your connection.');
            const button = document.getElementById('complete-module-btn');
            if (button) {
                button.disabled = false;
                button.textContent = 'Complete Module & Claim 1000 Points';
            }
            isProcessingCompletion = false;
        }
    }

    // Beautiful success modal with animation and redirect - KnowVa theme
    function showCompletionModal(totalPoints, score, percentage, totalQuestions, newlyGranted = [], awardedPoints) {
        // Grade logic
        let grade = '';
        if (percentage >= 90) grade = 'A+';
        else if (percentage >= 80) grade = 'A';
        else if (percentage >= 70) grade = 'B';
        else if (percentage >= 60) grade = 'C';
        else if (percentage >= 50) grade = 'D';
        else grade = 'F';

        // Points logic: if server provided awardedPoints, use it (authoritative)
        let pointsAwarded;
        if (typeof awardedPoints === 'number') {
            pointsAwarded = awardedPoints;
        } else {
            pointsAwarded = 500;
            if (percentage === 0) pointsAwarded = 0;
            else if (percentage >= 76) pointsAwarded = 1000;
            else if (percentage >= 51) pointsAwarded = 750;
        }

        // Show modal
        const modal = document.createElement('div');
        const scoreDisplay = totalQuestions ? `${score} / ${totalQuestions}` : `${percentage}%`;
        modal.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(20, 20, 40, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(5px);">
                <div style="background: linear-gradient(135deg, #F5F3FF 0%, #FFFBF0 100%); border-radius: 24px; padding: 50px 45px; text-align: center; max-width: 520px; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3), 0 0 1px rgba(107, 5, 4, 0.5); animation: popIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275);">
                    <div style="font-size: 80px; margin-bottom: 25px; animation: bounce 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55);">🎉</div>
                    <h2 style="color: #3D1A47; font-size: 36px; margin-bottom: 12px; font-weight: 800;">Module Complete!</h2>
                    <p style="color: #6B0504; font-size: 18px; margin-bottom: 20px; font-weight: 600;">Your Score: <span style='color:#3D1A47;'>${scoreDisplay}</span> (${percentage}%)</p>
                    <p style="color: #3D1A47; font-size: 18px; margin-bottom: 20px; font-weight: 700;">Grade: <span style='color:#FF8C00;'>${grade}</span></p>
                    <div style="background: linear-gradient(135deg, #3D1A47 0%, #2A0E32 100%); padding: 28px 25px; border-radius: 16px; margin-bottom: 35px; border: 2px solid #FF8C00;">
                        <p style="color: rgba(255,255,255,0.75); font-size: 13px; margin-bottom: 10px; font-weight: 600; letter-spacing: 1px;">POINTS EARNED</p>
                        <p style="color: #FF8C00; font-size: 56px; font-weight: 900; margin: 0;">+${pointsAwarded}</p>
                        <p style="color: rgba(255,255,255,0.7); font-size: 14px; margin-top: 12px; font-weight: 500;">Total Points: <span style="color: #FF8C00; font-weight: 700;">${totalPoints}</span></p>
                    </div>
                    ${newlyGranted && newlyGranted.length ? `<div style="margin-bottom:18px; text-align:left;"><strong style="color:#3D1A47;">New Badges Unlocked:</strong><div style="display:flex; gap:10px; margin-top:8px; flex-wrap:wrap;">${newlyGranted.map(b=>`<span style="background:#FFFBF0;border:1px solid #FF8C00;padding:6px 10px;border-radius:999px;font-weight:700;color:#3D1A47;">${b}</span>`).join('')}</div></div>` : ''}
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 0;">
                        <button onclick="this.style.opacity='0.5'; window.location.href='/profile'" style="background: linear-gradient(135deg, #3D1A47 0%, #2A0E32 100%); color: #FF8C00; border: 2px solid #FF8C00; padding: 14px 20px; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.3s; box-shadow: 0 8px 20px rgba(107, 5, 4, 0.2);">View Profile</button>
                        <button onclick="this.style.opacity='0.5'; window.location.href='/courses'" style="background: linear-gradient(135deg, #FF8C00 0%, #E67E00 100%); color: white; border: none; padding: 14px 20px; border-radius: 12px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all 0.3s; box-shadow: 0 8px 20px rgba(255, 140, 0, 0.3);">Continue Learning</button>
                    </div>
                </div>
            </div>
            <style>
                @keyframes popIn {
                    0% { transform: scale(0.3) rotateZ(-5deg); opacity: 0; }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1) rotateZ(0deg); opacity: 1; }
                }
                @keyframes bounce {
                    0%, 100% { transform: translateY(0) scale(1); }
                    40% { transform: translateY(-20px) scale(1.05); }
                    60% { transform: translateY(-10px) scale(0.95); }
                }
            </style>
        `;
        document.body.appendChild(modal);
    
        // Reset processing state when modal is closed (user clicks a button)
        const buttons = modal.querySelectorAll('button');
        buttons.forEach(btn => {
            const originalOnClick = btn.onclick;
            btn.onclick = function(e) {
                isProcessingCompletion = false;
                if (originalOnClick) originalOnClick.call(this, e);
            };
        });
    }

    // Error modal - KnowVa theme
    function showErrorModal(message) {
        const modal = document.createElement('div');
        modal.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(20, 20, 40, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(5px);">
                <div style="background: linear-gradient(135deg, #F5F3FF 0%, #FFFBF0 100%); border-radius: 24px; padding: 50px 45px; text-align: center; max-width: 520px; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3), 0 0 1px rgba(255, 70, 0, 0.5); animation: popIn 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275); border: 2px solid #FF8C00;">
                    <div style="font-size: 70px; margin-bottom: 25px; animation: shake 0.5s ease-in-out;">⚠️</div>
                    <h2 style="color: #6B0504; font-size: 32px; margin-bottom: 12px; font-weight: 800;">Oops!</h2>
                    <p style="color: #3D1A47; font-size: 16px; margin-bottom: 30px; font-weight: 500;">${message}</p>
                    <button onclick="this.parentElement.parentElement.remove(); isProcessingCompletion = false;" style="background: linear-gradient(135deg, #FF8C00 0%, #E67E00 100%); color: white; border: none; padding: 14px 35px; border-radius: 12px; font-size: 15px; font-weight: 700; cursor: pointer; transition: all 0.3s; box-shadow: 0 8px 20px rgba(255, 140, 0, 0.3);">Try Again</button>
                </div>
            </div>
            <style>
                @keyframes popIn {
                    0% { transform: scale(0.3) rotateZ(-5deg); opacity: 0; }
                    50% { transform: scale(1.05); }
                    100% { transform: scale(1) rotateZ(0deg); opacity: 1; }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0) rotateZ(0deg); }
                    25% { transform: translateX(-8px) rotateZ(-2deg); }
                    75% { transform: translateX(8px) rotateZ(2deg); }
                }
            </style>
        `;
        document.body.appendChild(modal);
    }

    // Informational modal for already-completed modules
    function showAlreadyCompletedModal(totalPoints, completedModules) {
        const modal = document.createElement('div');
        modal.innerHTML = `
            <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(20, 20, 40, 0.85); display: flex; align-items: center; justify-content: center; z-index: 10000; backdrop-filter: blur(5px);">
                <div style="background: linear-gradient(135deg, #FFF7ED 0%, #FFFFFF 100%); border-radius: 24px; padding: 40px 35px; text-align: center; max-width: 480px; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.12); animation: popIn 0.45s ease-out; border: 2px solid #FFD580;">
                    <div style="font-size: 64px; margin-bottom: 18px;">⚠️</div>
                    <h2 style="color: #6B0504; font-size: 28px; margin-bottom: 6px; font-weight: 800;">Oops!</h2>
                    <p style="color: #3D1A47; font-size: 16px; margin-bottom: 18px; font-weight: 600;">Module already completed</p>
                    <p style="color: #3D1A47; font-size: 14px; margin-bottom: 20px;">Your points and achievements are up to date.</p>
                    <div style="display:flex; gap:10px; justify-content:center;">
                        <button onclick="this.parentElement.parentElement.parentElement.remove(); window.location.href='/profile'; isProcessingCompletion = false;" style="background:#3D1A47;color:#FF8C00;border:2px solid #FF8C00;padding:10px 18px;border-radius:10px;font-weight:700;">View Profile</button>
                        <button onclick="this.parentElement.parentElement.parentElement.remove(); isProcessingCompletion = false;" style="background:#FF8C00;color:white;border:none;padding:10px 18px;border-radius:10px;font-weight:700;">Close</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    // Initialize event delegation when the script loads
    document.addEventListener('DOMContentLoaded', function() {
        console.log('🎯 Module completion system initialized');
    
        // Set up event delegation for dynamically created buttons
        document.addEventListener('click', function(e) {
            if (e.target && e.target.id === 'complete-module-btn') {
                console.log('🖱️ Complete module button clicked via delegation');
                e.preventDefault();
            
                // Additional protection against rapid clicks
                if (isProcessingCompletion) {
                    console.log('⏳ Completion already in progress, ignoring click');
                    return;
                }
            
                if (typeof window.completeModuleHandler === 'function') {
                    window.completeModuleHandler.call(e.target);
                } else {
                    console.error('❌ completeModuleHandler not found!');
                    showErrorModal('Completion system not loaded properly. Please refresh the page.');
                }
            }
        });

        // Auto-fix: observe quiz DOM and repair missing exposures/labels for modules
        (function setupQuizAutoFixes() {
            let lastRun = 0;
            function debounced() {
                const now = Date.now();
                if (now - lastRun < 200) return;
                lastRun = now;

                // 1) Update Next button label to 'Complete Quiz' when question X == total
                try {
                    document.querySelectorAll('.quiz-stats').forEach(stat => {
                        // the first child usually contains "Question: A / B"
                        const maybe = stat.querySelector('div');
                        if (!maybe) return;
                        const m = maybe.textContent.match(/Question:\s*(\d+)\s*\/\s*(\d+)/i);
                        if (m) {
                            const cur = parseInt(m[1], 10);
                            const tot = parseInt(m[2], 10);
                            const nextBtn = document.getElementById('next-question');
                            if (nextBtn) {
                                nextBtn.textContent = (cur === tot) ? 'Complete Quiz' : 'Next Question';
                            }
                        }
                    });
                } catch (e) {
                    // non-fatal
                }

                // 2) When results are rendered, ensure window.quizResults is exposed
                try {
                    const sd = document.querySelector('.score-display');
                    if (sd) {
                        // Expected format: "Your Score: X / Y (Z%)" or similar
                        const m2 = sd.textContent.match(/Your Score:\s*(\d+)\s*\/\s*(\d+)/i);
                        if (m2) {
                            const s = parseInt(m2[1], 10);
                            const t = parseInt(m2[2], 10);
                            // expose in a consistent shape for module-completion handler
                            window.quizResults = { score: s, total: t };
                            if (typeof window.score !== 'number') window.score = s;
                            if (!window.quizQuestions || window.quizQuestions.length !== t) {
                                // create a lightweight placeholder array so other code can read .length
                                window.quizQuestions = new Array(t);
                            }
                        }
                    }
                } catch (e) {
                    // ignore
                }
            }

            const observer = new MutationObserver(debounced);
            observer.observe(document.body, { childList: true, subtree: true, characterData: true });

            // run once on load in case quiz is already rendered
            setTimeout(debounced, 300);
        })();
    });