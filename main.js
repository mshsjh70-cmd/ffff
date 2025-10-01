// المتغيرات العامة
let game;
let currentScreen;
let selectedPiece = null;
let validMoves = [];
let aiLevel = 2;
let gameHistory = [];
let moveSound;
let captureSound;

// تهيئة التطبيق
document.addEventListener('DOMContentLoaded', function() {
    // تهيئة الأصوات
    moveSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
    captureSound = new Audio('data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQQAAAAAAA==');
    
    // إعداد مستمعي الأحداث للأزرار
    document.getElementById('play-offline').addEventListener('click', showDifficultyMenu);
    document.getElementById('play-online').addEventListener('click', showOnlineMessage);
    document.getElementById('leaderboard').addEventListener('click', showLeaderboard);
    document.getElementById('settings').addEventListener('click', showSettings);
    document.getElementById('back-to-main').addEventListener('click', showMainMenu);
    document.getElementById('back-from-leaderboard').addEventListener('click', showMainMenu);
    document.getElementById('back-from-settings').addEventListener('click', showMainMenu);
    document.getElementById('back-to-menu').addEventListener('click', showMainMenu);
    document.getElementById('undo-move').addEventListener('click', undoMove);
    document.getElementById('resign-game').addEventListener('click', resignGame);
    
    // أزرار مستوى الصعوبة
    const difficultyButtons = document.querySelectorAll('.difficulty-btn');
    difficultyButtons.forEach(button => {
        if (button.id !== 'back-to-main') {
            button.addEventListener('click', function() {
                aiLevel = parseInt(this.getAttribute('data-level'));
                startGame();
            });
        }
    });
    
    // إظهار القائمة الرئيسية أولاً
    showMainMenu();
    
    // تهيئة لوحة المتصدرين (بيانات وهمية)
    initializeLeaderboard();
});

// إظهار القائمة الرئيسية
function showMainMenu() {
    hideAllScreens();
    document.getElementById('main-menu').classList.add('active');
    currentScreen = 'main';
}

// إظهار قائمة مستوى الصعوبة
function showDifficultyMenu() {
    hideAllScreens();
    document.getElementById('difficulty-menu').classList.add('active');
    currentScreen = 'difficulty';
}

// إظهار شاشة اللعبة
function startGame() {
    hideAllScreens();
    document.getElementById('game-screen').classList.add('active');
    currentScreen = 'game';
    
    // تهيئة لعبة الشطرنج
    game = new Chess();
    gameHistory = [];
    selectedPiece = null;
    validMoves = [];
    
    // تحديث معلومات اللعبة
    updateGameInfo();
    
    // تهيئة المشهد ثلاثي الأبعاد
    initThreeScene();
    
    // رسم اللوحة والقطع
    renderBoard();
    renderPieces();
}

// إظهار لوحة المتصدرين
function showLeaderboard() {
    hideAllScreens();
    document.getElementById('leaderboard-screen').classList.add('active');
    currentScreen = 'leaderboard';
}

// إظهار الإعدادات
function showSettings() {
    hideAllScreens();
    document.getElementById('settings-screen').classList.add('active');
    currentScreen = 'settings';
}

// إخفاء جميع الشاشات
function hideAllScreens() {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => {
        screen.classList.remove('active');
    });
}

// رسالة للوضع الأونلاين (غير مطور بالكامل)
function showOnlineMessage() {
    alert('الوضع الأونلاين قيد التطوير. الرجاء اختيار اللعب أوفلاين.');
}

// تحديث معلومات اللعبة
function updateGameInfo() {
    const turnIndicator = document.getElementById('turn-indicator');
    const statusMessage = document.getElementById('status-message');
    
    turnIndicator.textContent = `دور: ${game.turn() === 'w' ? 'الأبيض' : 'الأسود'}`;
    
    if (game.in_checkmate()) {
        statusMessage.textContent = `كش ملك! ${game.turn() === 'w' ? 'الأسود' : 'الأبيض'} فاز!`;
    } else if (game.in_draw()) {
        statusMessage.textContent = 'تعادل!';
    } else if (game.in_check()) {
        statusMessage.textContent = 'كش!';
    } else {
        statusMessage.textContent = '';
    }
}

// التراجع عن الحركة
function undoMove() {
    if (gameHistory.length > 0) {
        game.undo();
        gameHistory.pop();
        
        // إذا كان دور الذكاء الاصطناعي، قم بإزالة حركته أيضًا
        if (game.turn() === 'b') {
            game.undo();
            gameHistory.pop();
        }
        
        renderBoard();
        renderPieces();
        updateGameInfo();
    }
}

// الاستسلام
function resignGame() {
    if (confirm('هل أنت متأكد من أنك تريد الاستسلام؟')) {
        alert(`اللعبة انتهت. ${game.turn() === 'w' ? 'الأسود' : 'الأبيض'} فاز!`);
        showMainMenu();
    }
}

// تهيئة لوحة المتصدرين ببيانات وهمية
function initializeLeaderboard() {
    const leaderboardList = document.getElementById('leaderboard-list');
    const players = [
        { name: 'أحمد', rating: 1850, wins: 42 },
        { name: 'محمد', rating: 1765, wins: 38 },
        { name: 'فاطمة', rating: 1720, wins: 35 },
        { name: 'خالد', rating: 1680, wins: 31 },
        { name: 'سارة', rating: 1650, wins: 29 }
    ];
    
    leaderboardList.innerHTML = '';
    players.forEach((player, index) => {
        const item = document.createElement('div');
        item.className = 'leaderboard-item';
        item.innerHTML = `
            <span>${index + 1}. ${player.name}</span>
            <span>${player.rating} (${player.wins} فوز)</span>
        `;
        leaderboardList.appendChild(item);
    });
}