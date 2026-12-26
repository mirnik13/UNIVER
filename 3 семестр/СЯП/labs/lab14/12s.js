class Sudoku {
    constructor() {
        this.resetBoard();
    }

    resetBoard() {
        this.board = Array.from({ length: 9 }, () => Array(9).fill("-"));
    }

    checkRows() {
        const errors = [];
        for (let i = 0; i < 9; i++) {
            const seen = new Set();
            for (let j = 0; j < 9; j++) {
                const cell = this.board[i][j];
                if (cell !== "-") {
                    if (seen.has(cell)) {
                        errors.push(`Ошибка в строке ${i + 1}`);
                        break;
                    }
                    seen.add(cell);
                }
            }
        }
        return errors;
    }

    checkColumns() {
        const errors = [];
        for (let j = 0; j < 9; j++) {
            const seen = new Set();
            for (let i = 0; i < 9; i++) {
                const cell = this.board[i][j];
                if (cell !== "-") {
                    if (seen.has(cell)) {
                        errors.push(`Ошибка в столбце ${j + 1}`);
                        break;
                    }
                    seen.add(cell);
                }
            }
        }
        return errors;
    }

    checkSquares() {
        const errors = [];
        for (let squareRow = 0; squareRow < 3; squareRow++) {
            for (let squareCol = 0; squareCol < 3; squareCol++) {
                const seen = new Set();
                for (let i = 0; i < 3; i++) {
                    for (let j = 0; j < 3; j++) {
                        //  // Получаем значение текущей ячейки
                        const cell = this.board[squareRow * 3 + i][squareCol * 3 + j];
                        if (cell !== "-") {
                            if (seen.has(cell)) {
                                errors.push(
                                    `Ошибка в квадрате (${squareRow + 1}, ${squareCol + 1})`
                                );
                                break;
                            }
                            seen.add(cell);
                        }
                    }
                }
            }
        }
        return errors;
    }

    checkBoard() {
        const rowErrors = this.checkRows();
        const colErrors = this.checkColumns();
        const squareErrors = this.checkSquares();

        const allErrors = [...rowErrors, ...colErrors, ...squareErrors];
        if (allErrors.length === 0) {
            console.log("Ошибок нет, поле корректно.");
        } else {
            console.log("Ошибки найдены:");
            allErrors.forEach((error) => console.log(error));
        }
    }

    generateValidBoard(i = "false") {
        const fillBoard = (row = 0, col = 0) => {
            if (row === 9) return true;
            if (col === 9) return fillBoard(row + 1, 0);
            if (this.board[row][col] !== "-") return fillBoard(row, col + 1);

            const numbers = Array.from({ length: 9 }, (_, i) => i + 1).sort(
                () => Math.random() - 0.5 );
            for (let num of numbers) {
                if (this.isValid(row, col, num)) {
                    this.board[row][col] = num;
                    if (fillBoard(row, col + 1)) return true;
                    this.board[row][col] = "-";
                }
            }
            return false;
        };

        this.isValid = (row, col, num) => {
            for (let i = 0; i < 9; i++) {
                if (this.board[row][i] === num || this.board[i][col] === num) {
                    return false;
                }
            }
            const startRow = Math.floor(row / 3) * 3;
            const startCol = Math.floor(col / 3) * 3;
            for (let i = 0; i < 3; i++) {
                for (let j = 0; j < 3; j++) {
                    if (this.board[startRow + i][startCol + j] === num) {
                        return false;
                    }
                }
            }
            return true;
        };

        this.resetBoard();
        fillBoard();
        
        console.log("Сгенерированное поле (до очистки случайных ячеек):");
        console.table(this.board);

        if (i === "true") {
            const cellsToClear = Math.floor(Math.random() * 21) + 20;
            for (let i = 0; i < cellsToClear; i++) {
                const row = Math.floor(Math.random() * 9);
                const col = Math.floor(Math.random() * 9);
                this.board[row][col] = "-";
            }
        }
        
        console.log("Поле после очистки случайных ячеек: ");
        console.table(this.board);
    }
}

const sudokuGame = new Sudoku();

console.log("Генерация поля: ");
sudokuGame.generateValidBoard("true");

console.log("Ошибки: ");
sudokuGame.checkBoard();

/*
sudokuGame.board[0][0] = 5; // Устанавливаем число 5 в первую ячейку первой строки
sudokuGame.board[0][1] = 5; // Дублируем 5 в следующую ячейку той же строки
 */
