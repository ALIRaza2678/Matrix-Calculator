let matrixA = [];
        let matrixB = [];

        function createMatrices() {
            const rowsA = parseInt(document.getElementById('rowsA').value);
            const colsA = parseInt(document.getElementById('colsA').value);
            const rowsB = parseInt(document.getElementById('rowsB').value);
            const colsB = parseInt(document.getElementById('colsB').value);

            createMatrix('matrixA', rowsA, colsA);
            createMatrix('matrixB', rowsB, colsB);
            hideResult();
        }

        function createMatrix(containerId, rows, cols) {
            const container = document.getElementById(containerId);
            container.innerHTML = '';
            container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
            container.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

            for (let i = 0; i < rows; i++) {
                for (let j = 0; j < cols; j++) {
                    const input = document.createElement('input');
                    input.type = 'number';
                    input.value = '0';
                    input.id = `${containerId}_${i}_${j}`;
                    container.appendChild(input);
                }
            }
        }

        function getMatrixValues(containerId, rows, cols) {
            const matrix = [];
            for (let i = 0; i < rows; i++) {
                matrix[i] = [];
                for (let j = 0; j < cols; j++) {
                    const value = document.getElementById(`${containerId}_${i}_${j}`).value;
                    matrix[i][j] = parseFloat(value) || 0;
                }
            }
            return matrix;
        }

        function performOperation(operation) {
            const rowsA = parseInt(document.getElementById('rowsA').value);
            const colsA = parseInt(document.getElementById('colsA').value);
            const rowsB = parseInt(document.getElementById('rowsB').value);
            const colsB = parseInt(document.getElementById('colsB').value);

            matrixA = getMatrixValues('matrixA', rowsA, colsA);
            matrixB = getMatrixValues('matrixB', rowsB, colsB);

            let result;
            let resultTitle;

            try {
                switch(operation) {
                    case 'add':
                        if (rowsA !== rowsB || colsA !== colsB) {
                            throw new Error('Matrices must have the same dimensions for addition');
                        }
                        result = addMatrices(matrixA, matrixB);
                        resultTitle = 'A + B =';
                        break;
                    
                    case 'subtract':
                        if (rowsA !== rowsB || colsA !== colsB) {
                            throw new Error('Matrices must have the same dimensions for subtraction');
                        }
                        result = subtractMatrices(matrixA, matrixB);
                        resultTitle = 'A - B =';
                        break;
                    
                    case 'multiply':
                        if (colsA !== rowsB) {
                            throw new Error('Number of columns in A must equal number of rows in B for multiplication');
                        }
                        result = multiplyMatrices(matrixA, matrixB);
                        resultTitle = 'A × B =';
                        break;
                }

                displayResult(result, resultTitle);
            } catch (error) {
                displayError(error.message);
            }
        }

        function addMatrices(a, b) {
            const result = [];
            for (let i = 0; i < a.length; i++) {
                result[i] = [];
                for (let j = 0; j < a[i].length; j++) {
                    result[i][j] = a[i][j] + b[i][j];
                }
            }
            return result;
        }

        function subtractMatrices(a, b) {
            const result = [];
            for (let i = 0; i < a.length; i++) {
                result[i] = [];
                for (let j = 0; j < a[i].length; j++) {
                    result[i][j] = a[i][j] - b[i][j];
                }
            }
            return result;
        }

        function multiplyMatrices(a, b) {
            const result = [];
            for (let i = 0; i < a.length; i++) {
                result[i] = [];
                for (let j = 0; j < b[0].length; j++) {
                    result[i][j] = 0;
                    for (let k = 0; k < b.length; k++) {
                        result[i][j] += a[i][k] * b[k][j];
                    }
                }
            }
            return result;
        }

        function checkProperty(property, matrixName) {
            const rows = parseInt(document.getElementById(matrixName === 'A' ? 'rowsA' : 'rowsB').value);
            const cols = parseInt(document.getElementById(matrixName === 'A' ? 'colsA' : 'colsB').value);
            
            if (rows !== cols) {
                displayError(`Matrix ${matrixName} must be square to check ${property} property`);
                return;
            }

            const matrix = getMatrixValues(matrixName === 'A' ? 'matrixA' : 'matrixB', rows, cols);
            
            let result;
            let message;

            if (property === 'nilpotent') {
                result = isNilpotent(matrix);
                message = `Matrix ${matrixName} is ${result.isNilpotent ? '' : 'NOT '}nilpotent`;
                if (result.isNilpotent) {
                    message += ` (A^${result.power} = 0)`;
                }
            } else if (property === 'idempotent') {
                result = isIdempotent(matrix);
                message = `Matrix ${matrixName} is ${result ? '' : 'NOT '}idempotent`;
                if (result) {
                    message += ' (A² = A)';
                }
            }

            if (result && (result.isNilpotent || result === true)) {
                displaySuccess(message);
            } else {
                displayInfo(message);
            }
        }

        function isNilpotent(matrix) {
            const n = matrix.length;
            let current = matrix;
            
            for (let power = 2; power <= n; power++) {
                current = multiplyMatrices(current, matrix);
                
                if (isZeroMatrix(current)) {
                    return { isNilpotent: true, power: power };
                }
            }
            
            return { isNilpotent: false };
        }

        function isIdempotent(matrix) {
            const squared = multiplyMatrices(matrix, matrix);
            return matricesEqual(matrix, squared);
        }

        function isZeroMatrix(matrix) {
            for (let i = 0; i < matrix.length; i++) {
                for (let j = 0; j < matrix[i].length; j++) {
                    if (Math.abs(matrix[i][j]) > 1e-10) {
                        return false;
                    }
                }
            }
            return true;
        }

        function matricesEqual(a, b) {
            if (a.length !== b.length || a[0].length !== b[0].length) {
                return false;
            }
            
            for (let i = 0; i < a.length; i++) {
                for (let j = 0; j < a[i].length; j++) {
                    if (Math.abs(a[i][j] - b[i][j]) > 1e-10) {
                        return false;
                    }
                }
            }
            return true;
        }

        function displayResult(matrix, title) {
            const resultDiv = document.getElementById('result');
            const contentDiv = document.getElementById('resultContent');
            
            let html = `<h4>${title}</h4>`;
            html += '<div class="result-matrix"><table>';
            
            for (let i = 0; i < matrix.length; i++) {
                html += '<tr>';
                for (let j = 0; j < matrix[i].length; j++) {
                    html += `<td>${matrix[i][j].toFixed(2)}</td>`;
                }
                html += '</tr>';
            }
            
            html += '</table></div>';
            
            contentDiv.innerHTML = html;
            resultDiv.style.display = 'block';
        }

        function displayError(message) {
            const resultDiv = document.getElementById('result');
            const contentDiv = document.getElementById('resultContent');
            
            contentDiv.innerHTML = `<div class="error">${message}</div>`;
            resultDiv.style.display = 'block';
        }

        function displaySuccess(message) {
            const resultDiv = document.getElementById('result');
            const contentDiv = document.getElementById('resultContent');
            
            contentDiv.innerHTML = `<div class="success">${message}</div>`;
            resultDiv.style.display = 'block';
        }

        function displayInfo(message) {
            const resultDiv = document.getElementById('result');
            const contentDiv = document.getElementById('resultContent');
            
            contentDiv.innerHTML = `<div class="info">${message}</div>`;
            resultDiv.style.display = 'block';
        }

        function hideResult() {
            document.getElementById('result').style.display = 'none';
        }

        function randomFill() {
            const inputs = document.querySelectorAll('input[type="number"][id*="matrix"]');
            inputs.forEach(input => {
                input.value = Math.floor(Math.random() * 21) - 10; // Random number between -10 and 10
            });
        }

        function clearAll() {
            const inputs = document.querySelectorAll('input[type="number"][id*="matrix"]');
            inputs.forEach(input => {
                input.value = '0';
            });
            hideResult();
        }

        // Initialize with default matrices
        createMatrices();