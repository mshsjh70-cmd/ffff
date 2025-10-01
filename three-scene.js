// المتغيرات الخاصة بالمشهد ثلاثي الأبعاد
let scene, camera, renderer, board, pieces = [];
let raycaster, mouse;
let selectedPieceMesh = null;

// تهيئة المشهد ثلاثي الأبعاد
function initThreeScene() {
    // إنشاء المشهد
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB);
    
    // إنشاء الكاميرا
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 10, 10);
    camera.lookAt(0, 0, 0);
    
    // إنشاء العارض
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight * 0.8);
    renderer.shadowMap.enabled = true;
    document.getElementById('game-container').appendChild(renderer.domElement);
    
    // إضافة الضوء
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7);
    directionalLight.castShadow = true;
    scene.add(directionalLight);
    
    // إنشاء لوحة الشطرنج
    createBoard();
    
    // إعداد Raycaster للكشف عن النقرات
    raycaster = new THREE.Raycaster();
    mouse = new THREE.Vector2();
    
    // إضافة مستمعي الأحداث
    window.addEventListener('resize', onWindowResize);
    renderer.domElement.addEventListener('click', onCanvasClick);
    renderer.domElement.addEventListener('mousemove', onMouseMove);
    
    // بدء عرض المشهد
    animate();
}

// إنشاء لوحة الشطرنج
function createBoard() {
    board = new THREE.Group();
    
    // إنشاء قاعدة اللوحة
    const boardGeometry = new THREE.BoxGeometry(9, 0.5, 9);
    const boardMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const boardBase = new THREE.Mesh(boardGeometry, boardMaterial);
    boardBase.position.y = -0.25;
    boardBase.receiveShadow = true;
    board.add(boardBase);
    
    // إنشاء المربعات
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const squareGeometry = new THREE.BoxGeometry(1, 0.1, 1);
            const squareColor = (i + j) % 2 === 0 ? 0xF0D9B5 : 0xB58863;
            const squareMaterial = new THREE.MeshStandardMaterial({ color: squareColor });
            const square = new THREE.Mesh(squareGeometry, squareMaterial);
            
            square.position.x = i - 3.5;
            square.position.z = j - 3.5;
            square.position.y = 0;
            square.userData = { type: 'square', file: i, rank: j };
            square.receiveShadow = true;
            
            board.add(square);
        }
    }
    
    scene.add(board);
}

// رسم القطع على اللوحة
function renderPieces() {
    // إزالة القطع القديمة
    pieces.forEach(piece => scene.remove(piece));
    pieces = [];
    
    // إنشاء القطع الجديدة
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = game.board()[j][i];
            if (square) {
                const piece = createPiece(square.type, square.color, i, j);
                pieces.push(piece);
                scene.add(piece);
            }
        }
    }
}

// إنشاء قطعة شطرنج
function createPiece(type, color, file, rank) {
    const pieceGroup = new THREE.Group();
    pieceGroup.userData = { type, color, file, rank };
    
    // إنشاء قاعدة القطعة
    const baseGeometry = new THREE.CylinderGeometry(0.4, 0.4, 0.2, 32);
    const baseMaterial = new THREE.MeshStandardMaterial({ 
        color: color === 'w' ? 0xFFFFFF : 0x000000 
    });
    const base = new THREE.Mesh(baseGeometry, baseMaterial);
    base.position.y = 0.1;
    base.castShadow = true;
    pieceGroup.add(base);
    
    // إنشاء الجسم الرئيسي للقطعة بناءً على نوعها
    let bodyGeometry;
    
    switch(type) {
        case 'p': // بيدق
            bodyGeometry = new THREE.CylinderGeometry(0.3, 0.25, 0.6, 32);
            break;
        case 'r': // قلعة
            bodyGeometry = new THREE.BoxGeometry(0.6, 0.8, 0.6);
            break;
        case 'n': // حصان
            bodyGeometry = new THREE.ConeGeometry(0.35, 0.8, 32);
            break;
        case 'b': // فيل
            bodyGeometry = new THREE.SphereGeometry(0.35, 32, 32);
            break;
        case 'q': // ملكة
            bodyGeometry = new THREE.ConeGeometry(0.4, 1, 32);
            break;
        case 'k': // ملك
            bodyGeometry = new THREE.CylinderGeometry(0.35, 0.3, 0.9, 32);
            const crossGeometry = new THREE.BoxGeometry(0.1, 0.4, 0.1);
            const cross = new THREE.Mesh(crossGeometry, baseMaterial);
            cross.position.y = 0.7;
            pieceGroup.add(cross);
            break;
    }
    
    if (bodyGeometry) {
        const body = new THREE.Mesh(bodyGeometry, baseMaterial);
        body.position.y = 0.5;
        body.castShadow = true;
        pieceGroup.add(body);
    }
    
    // وضع القطعة في مكانها الصحيح
    pieceGroup.position.x = file - 3.5;
    pieceGroup.position.z = rank - 3.5;
    pieceGroup.position.y = 0.2;
    
    return pieceGroup;
}

// عرض اللوحة (إزالة التمييز عن المربعات)
function renderBoard() {
    board.children.forEach(child => {
        if (child.userData.type === 'square') {
            // إعادة لون المربع الأصلي
            const squareColor = (child.userData.file + child.userData.rank) % 2 === 0 ? 0xF0D9B5 : 0xB58863;
            child.material.color.setHex(squareColor);
        }
    });
    
    // إزالة تمييز القطعة المحددة
    if (selectedPieceMesh) {
        selectedPieceMesh.children[0].material.emissive.setHex(0x000000);
        selectedPieceMesh = null;
    }
}

// التعامل مع نقرات الماوس
function onCanvasClick(event) {
    // تحديث موضع الماوس
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // تحديث الـ raycaster
    raycaster.setFromCamera(mouse, camera);
    
    // حساب التقاطعات مع القطع
    const pieceIntersects = raycaster.intersectObjects(pieces);
    
    if (pieceIntersects.length > 0) {
        const clickedPiece = pieceIntersects[0].object.parent;
        handlePieceClick(clickedPiece);
        return;
    }
    
    // حساب التقاطعات مع المربعات
    const boardIntersects = raycaster.intersectObjects(board.children);
    
    if (boardIntersects.length > 0 && selectedPiece) {
        const clickedSquare = boardIntersects[0].object;
        handleSquareClick(clickedSquare);
    }
}

// التعامل مع حركة الماوس
function onMouseMove(event) {
    // تحديث موضع الماوس
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// التعامل مع نقرات القطع
function handlePieceClick(piece) {
    const pieceData = piece.userData;
    const piecePosition = { file: pieceData.file, rank: pieceData.rank };
    const square = game.get(convertPosition(piecePosition));
    
    // إذا لم تكن القطعة للاعب الحالي، لا تفعل شيئاً
    if (square && square.color !== game.turn()) {
        return;
    }
    
    // إذا كانت القطعة المحددة هي نفسها، قم بإلغاء التحديد
    if (selectedPiece && selectedPiece.file === pieceData.file && selectedPiece.rank === pieceData.rank) {
        selectedPiece = null;
        validMoves = [];
        renderBoard();
        return;
    }
    
    // تحديد القطعة الجديدة
    selectedPiece = piecePosition;
    
    // الحصول على الحركات المتاحة
    validMoves = game.moves({
        square: convertPosition(piecePosition),
        verbose: true
    });
    
    // عرض الحركات المتاحة
    renderBoard();
    highlightValidMoves();
    
    // تمييز القطعة المحددة
    selectedPieceMesh = piece;
    piece.children[0].material.emissive.setHex(0x444400);
}

// التعامل مع نقرات المربعات
function handleSquareClick(square) {
    if (!selectedPiece) return;
    
    const targetPosition = {
        file: square.userData.file,
        rank: square.userData.rank
    };
    
    // التحقق مما إذا كانت الحركة صالحة
    const move = validMoves.find(m => 
        m.to === convertPosition(targetPosition)
    );
    
    if (move) {
        // تنفيذ الحركة
        game.move(move);
        gameHistory.push(move);
        
        // تشغيل الصوت المناسب
        if (move.captured) {
            if (document.getElementById('sound-toggle').checked) {
                captureSound.play();
            }
        } else {
            if (document.getElementById('sound-toggle').checked) {
                moveSound.play();
            }
        }
        
        // إعادة رسم اللوحة والقطع
        renderBoard();
        renderPieces();
        updateGameInfo();
        
        // إعادة تعيين القطعة المحددة والحركات المتاحة
        selectedPiece = null;
        validMoves = [];
        
        // إذا كانت اللعبة لم تنته بعد، دع الذكاء الاصطناعي يلعب
        if (!game.game_over() && game.turn() === 'b') {
            setTimeout(makeAIMove, 500);
        }
    }
}

// تمييز الحركات المتاحة
function highlightValidMoves() {
    validMoves.forEach(move => {
        const position = convertAlgebraic(move.to);
        const square = board.children.find(child => 
            child.userData.file === position.file && 
            child.userData.rank === position.rank
        );
        
        if (square) {
            // إذا كانت الحركة تتضمن أخذ قطعة، استخدم اللون الأحمر
            if (move.captured) {
                square.material.color.setHex(0xFF0000);
            } else {
                square.material.color.setHex(0x0000FF);
            }
        }
    });
}

// تحويل الموضع إلى ترميز الجبرية (مثل "e4")
function convertPosition(position) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    return files[position.file] + ranks[position.rank];
}

// تحويل ترميز الجبرية إلى موضع
function convertAlgebraic(algebraic) {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    
    return {
        file: files.indexOf(algebraic[0]),
        rank: ranks.indexOf(algebraic[1])
    };
}

// حركة الذكاء الاصطناعي
function makeAIMove() {
    const move = getBestMove(game, aiLevel);
    
    if (move) {
        game.move(move);
        gameHistory.push(move);
        
        // تشغيل الصوت المناسب
        if (move.captured) {
            if (document.getElementById('sound-toggle').checked) {
                captureSound.play();
            }
        } else {
            if (document.getElementById('sound-toggle').checked) {
                moveSound.play();
            }
        }
        
        renderBoard();
        renderPieces();
        updateGameInfo();
    }
}

// التعامل مع تغيير حجم النافذة
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight * 0.8);
}

// دورة العرض
function animate() {
    requestAnimationFrame(animate);
    
    // تدوير الكاميرا ببطء إذا رغب المستخدم
    if (currentScreen === 'game') {
        // يمكن إضافة تحكم بالكاميرا هنا
    }
    
    renderer.render(scene, camera);
}