// --- Hadeel Al-Athar Platform Multi-Page State & Logic --- //

// Default State
const DEFAULT_STATE = {
    isLoggedIn: false,
    name: '',
    roses: 0
};

// State Management via localStorage
function loadState() {
    const saved = localStorage.getItem('hadeel_state');
    if (saved) {
        return JSON.parse(saved);
    }
    return DEFAULT_STATE;
}

function saveState(state) {
    localStorage.setItem('hadeel_state', JSON.stringify(state));
}

// Global UI Updates
function updateGlobalUI() {
    const state = loadState();
    const miniProfile = document.getElementById('mini-profile');
    if (miniProfile) {
        if (state.isLoggedIn) {
            miniProfile.classList.remove('hidden');
            document.getElementById('user-name-display').innerText = state.name;
            document.getElementById('user-roses-display').innerText = state.roses;
        } else {
            miniProfile.classList.add('hidden');
        }
    }
}

// --- Page Transitions & Routing --- //

// Smooth Navigation with Character Flight
function navigateTo(url) {
    // The click delegation handles the flight animation.
    // We just need to delay the page fade to match the flight duration.

    // If birds exist, delay the transition to let them fly
    const hadeel = document.getElementById('hadeel-character');
    if (hadeel) {
        setTimeout(() => {
            executePageTransition(url);
        }, 800); // Wait for 800ms flight
    } else {
        executePageTransition(url);
    }
}

function executePageTransition(url) {
    document.body.classList.add('fade-out');
    const overlay = document.getElementById('page-transition-overlay');
    if (overlay) {
        overlay.style.opacity = '1';
        overlay.style.visibility = 'visible';
    }

    setTimeout(() => {
        window.location.href = url;
    }, 400); // 400ms matches CSS transition
}

// Animate Characters to Clicked Element
function flyCharactersToTarget(targetElement) {
    const hadeel = document.getElementById('hadeel-character');
    const mother = document.getElementById('mother-character');

    if (!hadeel || !mother) return;

    // Get current bounding rects of characters
    const hadeelRect = hadeel.getBoundingClientRect();
    const motherRect = mother.getBoundingClientRect();

    // Get target coordinates (center of the element)
    const targetRect = targetElement.getBoundingClientRect();
    const targetX = targetRect.left + (targetRect.width / 2);
    const targetY = targetRect.top + (targetRect.height / 2);

    // Stop the CSS float animation so we can manually transform
    hadeel.classList.remove('float-anim');
    mother.classList.remove('float-anim');

    // Calculate translation distance
    const moveHadeelX = targetX - (hadeelRect.left + hadeelRect.width / 2);
    const moveHadeelY = targetY - (hadeelRect.top + hadeelRect.height / 2);

    const moveMotherX = targetX - (motherRect.left + motherRect.width / 2);
    const moveMotherY = targetY - (motherRect.top + motherRect.height / 2);

    // Calculate distance to determine the "arc" height
    const distance = Math.hypot(moveHadeelX, moveHadeelY);
    // Add a natural arc upwards (negative Y) based on distance
    const arcHeight = Math.min(distance * 0.3, 150);

    // Add a "swooping" animation by animating transform with custom cubic-bezier
    // The curve (0.42, 0, 0.58, 1) is ease-in-out. A curve like (0.25, 1, 0.5, 1) decelerates.
    // To make an arc, we can use CSS animations or just simple transform with a slight overshoot.
    // For a real bird feel:
    // 1. Point towards target
    // 2. Fly fast then slow down as they land!

    // Calculate angle towards target
    let angleRad = Math.atan2(moveHadeelY, moveHadeelX);
    let angleDeg = angleRad * (180 / Math.PI);

    // Birds tilt down when diving, up when rising
    let tilt = moveHadeelY > 0 ? 15 : -15;

    // Hadeel flies with a swoop
    hadeel.style.transition = 'transform 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)'; // slight bounce at end
    hadeel.style.transform = `translate(${moveHadeelX}px, ${moveHadeelY - arcHeight / 2}px) scale(0.6) rotate(${tilt}deg)`;

    // Mother follows slightly behind/above target, slightly slower
    mother.style.transition = 'transform 1s cubic-bezier(0.34, 1.56, 0.64, 1)';
    mother.style.transform = `translate(${moveMotherX - 30}px, ${moveMotherY - arcHeight - 20}px) scale(0.55) rotate(${tilt - 5}deg)`;

    // Speed up their wing flaps during flight (if they have CSS animation)
    hadeel.style.animationDuration = '0.2s';
    mother.style.animationDuration = '0.3s';
}

// Handle Page Load Transitions & Global Clicks
document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI
    updateGlobalUI();

    // Remove loading overlay smoothly
    const overlay = document.getElementById('page-transition-overlay');
    if (overlay) {
        setTimeout(() => {
            document.body.classList.add('loaded');
        }, 100);
    }

    // Global Event Delegation for ALL navigation buttons/links
    // This ensures characters fly to any clicked element that causes navigation
    document.addEventListener('click', (e) => {
        // Find closest button or link that was clicked
        const target = e.target.closest('button, a, .landmark-card, .menu-item');
        if (!target) return;

        // If it has an onclick that includes navigateTo or is a link
        const onclickAttr = target.getAttribute('onclick');
        const hrefAttr = target.getAttribute('href');

        if ((onclickAttr && (onclickAttr.includes('navigateTo') || onclickAttr.includes('logout') || onclickAttr.includes('completeActivity'))) || (hrefAttr && hrefAttr !== '#' && !hrefAttr.startsWith('javascript:'))) {
            // It's a navigation or interactive element!
            flyCharactersToTarget(target);
        }
    });
});

// --- Actions Logic --- //

// Add Rose (Blooming Effect + State Update)
function addRose() {
    const state = loadState();
    if (!state.isLoggedIn) {
        // Redirect to join page if not logged in
        alert('يجب عليك تسجيل الدخول أولاً لجمع الوردات!');
        navigateTo('join.html');
        return;
    }

    // Increase roses
    state.roses += 1;
    saveState(state);
    updateGlobalUI();

    triggerBloomEffect();
}

function triggerBloomEffect() {
    // Create bloom container if it doesn't exist
    let container = document.getElementById('bloom-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'bloom-container';
        container.className = 'bloom-container';
        document.body.appendChild(container);
    }

    const flower = document.createElement('i');
    flower.className = 'fa-solid fa-seedling flower-bloom';
    container.appendChild(flower);

    // Optional Sound Effect (Audio API can be added here)
    const audio = new Audio('https://actions.google.com/sounds/v1/cartoon/plop.ogg');
    audio.volume = 0.2;
    audio.play().catch(e => console.log("Audio play prevented by browser"));

    setTimeout(() => {
        flower.remove();
    }, 2500); // Matches animation duration
}

// Data Array for Landmarks (used across pages)
const landmarksData = {
    'nabawi': { name: 'المسجد النبوي', icon: 'fa-mosque', desc: 'هنا عبق التاريخ، قصة قصيرة تحكى عن هذا المعلم العظيم حيث كان النبي ﷺ وصحابته الكرام. بني هذا المسجد بعد الهجرة مباشرة.' },
    'quba': { name: 'مسجد قباء', icon: 'fa-kaaba', desc: 'أول مسجد بني في الإسلام. أسسه النبي ﷺ عندما وصل للمدينة.' },
    'qiblatain': { name: 'مسجد القبلتين', icon: 'fa-praying-hands', desc: 'المسجد الذي نزل فيه الوحي بتغيير القبلة من بيت المقدس إلى الكعبة المشرفة.' },
    'roma': { name: 'بئر رومة', icon: 'fa-water', desc: 'البئر العذبة التي اشتراها الصحابي عثمان بن عفان رضي الله عنه ووقفها للمسلمين.' },
    'khandaq': { name: 'غزوة الخندق', icon: 'fa-mountain', desc: 'موقع الخندق الذي حفره المسلمون لحماية المدينة في غزوة الأحزاب باقتراح من سلمان الفارسي.' },
    'hijaz': { name: 'سكة حديد الحجاز', icon: 'fa-train', desc: 'محطة أثرية تاريخية كانت تربط دمشق بالمدينة المنورة لتسهيل رحلة الحجاج.' },
    'uhud': { name: 'جبل أحد', icon: 'fa-mountain-sun', desc: 'الجبل الذي يحبنا ونحبه كما قال النبي ﷺ. شهد غزوة أحد الشهيرة.' },
    'seven': { name: 'المساجد السبعة', icon: 'fa-place-of-worship', desc: 'مجموعة مساجد صغيرة تقع في منطقة الخندق، تعود لقصص تاريخية عن مواقع الصحابة.' }
};
