// دالة الذكاء الاصطناعي البسيطة للشطرنج
function getBestMove(game, depth) {
    // إذا كانت اللعبة انتهت، لا توجد حركات
    if (game.game_over()) return null;
    
    // الحصول على جميع الحركات الممكنة
    const moves = game.moves({ verbose: true });
    
    // إذا لم توجد حركات، ارجع null
    if (moves.length === 0) return null;
    
    // تقييم كل حركة واختيار الأفضل
    let bestMove = null;
    let bestValue = -Infinity;
    
    for (const move of moves) {
        // تنفيذ الحركة
        game.move(move);
        
        // تقييم الموقف بعد الحركة
        const value = -evaluatePosition(game, depth - 1, -Infinity, Infinity, false);
        
        // التراجع عن الحركة
        game.undo();
        
        // تحديث أفضل حركة إذا كانت هذه أفضل
        if (value > bestValue) {
            bestValue = value;
            bestMove = move;
        }
    }
    
    return bestMove;
}

// تقييم موقف الشطرنج
function evaluatePosition(game, depth, alpha, beta, maximizingPlayer) {
    // إذا وصلنا إلى العمق المطلوب أو انتهت اللعبة، ارجع التقييم
    if (depth === 0 || game.game_over()) {
        return evaluateBoard(game);
    }
    
    const moves = game.moves({ verbose: true });
    
    if (maximizingPlayer) {
        let maxEval = -Infinity;
        
        for (const move of moves) {
            game.move(move);
            const evaluation = evaluatePosition(game, depth - 1, alpha, beta, false);
            game.undo();
            
            maxEval = Math.max(maxEval, evaluation);
            alpha = Math.max(alpha, evaluation);
            
            if (beta <= alpha) break;
        }
        
        return maxEval;
    } else {
        let minEval = Infinity;
        
        for (const move of moves) {
            game.move(move);
            const evaluation = evaluatePosition(game, depth - 1, alpha, beta, true);
            game.undo();
            
            minEval = Math.min(minEval, evaluation);
            beta = Math.min(beta, evaluation);
            
            if (beta <= alpha) break;
        }
        
        return minEval;
    }
}

// تقييم اللوحة بناءً على القطع
function evaluateBoard(game) {
    if (game.in_checkmate()) {
        return game.turn() === 'w' ? -10000 : 10000;
    }
    
    if (game.in_draw()) {
        return 0;
    }
    
    let evaluation = 0;
    const pieceValues = {
        'p': 10,   // بيدق
        'n': 30,   // حصان
        'b': 30,   // فيل
        'r': 50,   // قلعة
        'q': 90,   // ملكة
        'k': 900   // ملك
    };
    
    // جمع قيم القطع
    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            const square = game.board()[j][i];
            if (square) {
                const value = pieceValues[square.type];
                evaluation += square.color === 'w' ? value : -value;
            }
        }
    }
    
    // إضافة نقاط إضافية للتحكم في المركز
    const centerSquares = ['d4', 'd5', 'e4', 'e5'];
    centerSquares.forEach(square => {
        if (game.get(square)) {
            const piece = game.get(square);
            evaluation += piece.color === 'w' ? 5 : -5;
        }
    });
    
    return evaluation;
}