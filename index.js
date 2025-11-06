
let array = [];
        let selectedAlgorithm = 'bubble';
        let isSorting = false;
        let animationSpeed = 500;

        const speedSlider = document.getElementById('speedSlider');
        const speedValue = document.getElementById('speedValue');

        speedSlider.addEventListener('input', (e) => {
            animationSpeed = 1000 - (parseInt(e.target.value) * 9);
            speedValue.textContent = e.target.value;
        });

        function selectAlgorithm(algo) {
            if (isSorting) return;
            
            selectedAlgorithm = algo;
            
            document.querySelectorAll('.algo-btn').forEach(btn => btn.classList.remove('active'));
            event.target.classList.add('active');
            
            document.querySelectorAll('.algorithm-info').forEach(info => info.classList.remove('active'));
            document.getElementById(algo + 'Info').classList.add('active');
            
            updateComplexity();
        }

        function updateComplexity() {
            const complexities = {
                bubble: { time: 'O(n²)', space: 'O(1)' },
                selection: { time: 'O(n²)', space: 'O(1)' },
                insertion: { time: 'O(n²)', space: 'O(1)' },
                merge: { time: 'O(n log n)', space: 'O(n)' },
                quick: { time: 'O(n log n)', space: 'O(log n)' }
            };
            
            document.getElementById('timeComplexity').textContent = complexities[selectedAlgorithm].time;
            document.getElementById('spaceComplexity').textContent = complexities[selectedAlgorithm].space;
        }

        function generateRandom() {
            if (isSorting) return;
            const size = 10;
            const randomArray = Array.from({length: size}, () => Math.floor(Math.random() * 100) + 10);
            document.getElementById('arrayInput').value = randomArray.join(', ');
            renderArray();
        }

        // Add event listener for array input changes
        document.getElementById('arrayInput').addEventListener('input', function() {
            renderArray();
        });

        function renderArray() {
            const input = document.getElementById('arrayInput').value;
            array = input.split(',').map(num => parseInt(num.trim())).filter(num => !isNaN(num));
            
            const visualArea = document.getElementById('visualizationArea');
            visualArea.innerHTML = '';
            
            const maxVal = Math.max(...array);
            const barWidth = Math.min(80, (visualArea.offsetWidth - array.length * 5) / array.length);
            
            array.forEach((val, idx) => {
                const bar = document.createElement('div');
                bar.className = 'bar';
                bar.style.height = `${(val / maxVal) * 300}px`;
                bar.style.width = `${barWidth}px`;
                bar.textContent = val;
                bar.id = `bar-${idx}`;
                visualArea.appendChild(bar);
            });
            
            document.getElementById('comparisons').textContent = '0';
            document.getElementById('swaps').textContent = '0';
        }

        function reset() {
            if (isSorting) return;
            renderArray();
        }

        async function startSort() {
            if (isSorting) return;
            isSorting = true;
            
            renderArray();
            
            const arrCopy = [...array];
            
            switch(selectedAlgorithm) {
                case 'bubble':
                    await bubbleSortVisualize(arrCopy);
                    break;
                case 'selection':
                    await selectionSortVisualize(arrCopy);
                    break;
                case 'insertion':
                    await insertionSortVisualize(arrCopy);
                    break;
                case 'merge':
                    await mergeSortVisualize(arrCopy, 0, arrCopy.length - 1);
                    break;
                case 'quick':
                    await quickSortVisualize(arrCopy, 0, arrCopy.length - 1);
                    break;
            }
            
            await markAllSorted();
            isSorting = false;
        }

        async function bubbleSortVisualize(arr) {
            let comparisons = 0;
            let swaps = 0;
            const n = arr.length;
            
            for (let i = 0; i < n - 1; i++) {
                for (let j = 0; j < n - i - 1; j++) {
                    await highlightBars([j, j + 1], 'comparing');
                    comparisons++;
                    document.getElementById('comparisons').textContent = comparisons;
                    
                    if (arr[j] > arr[j + 1]) {
                        await highlightBars([j, j + 1], 'swapping');
                        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                        await updateBars(arr);
                        swaps++;
                        document.getElementById('swaps').textContent = swaps;
                    }
                    
                    await clearHighlight([j, j + 1]);
                }
                await markSorted(n - i - 1);
            }
            await markSorted(0);
        }

        async function mergeSortVisualize(arr, left, right) {
            if (left >= right) return;
            
            const mid = Math.floor((left + right) / 2);
            await mergeSortVisualize(arr, left, mid);
            await mergeSortVisualize(arr, mid + 1, right);
            await mergeVisualize(arr, left, mid, right);
        }

        async function mergeVisualize(arr, left, mid, right) {
            const leftArr = arr.slice(left, mid + 1);
            const rightArr = arr.slice(mid + 1, right + 1);
            
            let i = 0, j = 0, k = left;
            let comparisons = parseInt(document.getElementById('comparisons').textContent);
            let swaps = parseInt(document.getElementById('swaps').textContent);
            
            while (i < leftArr.length && j < rightArr.length) {
                await highlightBars([k], 'comparing');
                comparisons++;
                document.getElementById('comparisons').textContent = comparisons;
                
                if (leftArr[i] <= rightArr[j]) {
                    arr[k] = leftArr[i];
                    i++;
                } else {
                    arr[k] = rightArr[j];
                    j++;
                }
                
                await updateBars(arr);
                swaps++;
                document.getElementById('swaps').textContent = swaps;
                await clearHighlight([k]);
                k++;
            }
            
            while (i < leftArr.length) {
                arr[k] = leftArr[i];
                await updateBars(arr);
                i++;
                k++;
            }
            
            while (j < rightArr.length) {
                arr[k] = rightArr[j];
                await updateBars(arr);
                j++;
                k++;
            }
        }

        async function quickSortVisualize(arr, low, high) {
            if (low < high) {
                const pivotIndex = await partitionVisualize(arr, low, high);
                await quickSortVisualize(arr, low, pivotIndex - 1);
                await quickSortVisualize(arr, pivotIndex + 1, high);
            }
        }

        async function selectionSortVisualize(arr) {
            let comparisons = 0;
            let swaps = 0;
            const n = arr.length;

            for (let i = 0; i < n - 1; i++) {
                let minIdx = i;
                
                // Find minimum element in unsorted array
                for (let j = i + 1; j < n; j++) {
                    await highlightBars([minIdx, j], 'comparing');
                    comparisons++;
                    document.getElementById('comparisons').textContent = comparisons;
                    
                    if (arr[j] < arr[minIdx]) {
                        await clearHighlight([minIdx]);
                        minIdx = j;
                    } else {
                        await clearHighlight([j]);
                    }
                }

                // Swap the found minimum element with the first element of unsorted part
                if (minIdx !== i) {
                    await highlightBars([i, minIdx], 'swapping');
                    [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
                    await updateBars(arr);
                    swaps++;
                    document.getElementById('swaps').textContent = swaps;
                    await clearHighlight([i, minIdx]);
                }

                await markSorted(i);
            }
            await markSorted(n - 1);
        }

        async function insertionSortVisualize(arr) {
            let comparisons = 0;
            let swaps = 0;
            const n = arr.length;

            // Mark first element as sorted
            await markSorted(0);

            for (let i = 1; i < n; i++) {
                let key = arr[i];
                let j = i - 1;

                await highlightBars([i], 'comparing');

                while (j >= 0 && arr[j] > key) {
                    await highlightBars([j, j + 1], 'comparing');
                    comparisons++;
                    document.getElementById('comparisons').textContent = comparisons;

                    await highlightBars([j, j + 1], 'swapping');
                    arr[j + 1] = arr[j];
                    await updateBars(arr);
                    swaps++;
                    document.getElementById('swaps').textContent = swaps;

                    await clearHighlight([j, j + 1]);
                    j--;
                }

                arr[j + 1] = key;
                await updateBars(arr);
                await clearHighlight([i]);
                await markSorted(i);
            }
        }

        async function partitionVisualize(arr, low, high) {
            const pivot = arr[high];
            let i = low - 1;
            let comparisons = parseInt(document.getElementById('comparisons').textContent);
            let swaps = parseInt(document.getElementById('swaps').textContent);
            
            await highlightBars([high], 'swapping');
            
            for (let j = low; j < high; j++) {
                await highlightBars([j], 'comparing');
                comparisons++;
                document.getElementById('comparisons').textContent = comparisons;
                
                if (arr[j] < pivot) {
                    i++;
                    [arr[i], arr[j]] = [arr[j], arr[i]];
                    await updateBars(arr);
                    swaps++;
                    document.getElementById('swaps').textContent = swaps;
                }
                
                await clearHighlight([j]);
            }
            
            [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
            await updateBars(arr);
            await clearHighlight([high]);
            
            return i + 1;
        }

        async function highlightBars(indices, className) {
            indices.forEach(idx => {
                const bar = document.getElementById(`bar-${idx}`);
                if (bar) bar.className = `bar ${className}`;
            });
            await sleep(animationSpeed);
        }

        async function clearHighlight(indices) {
            indices.forEach(idx => {
                const bar = document.getElementById(`bar-${idx}`);
                if (bar && !bar.classList.contains('sorted')) {
                    bar.className = 'bar';
                }
            });
        }

        async function markSorted(index) {
            const bar = document.getElementById(`bar-${index}`);
            if (bar) bar.className = 'bar sorted';
            await sleep(animationSpeed);
        }

        async function markAllSorted() {
            for (let i = 0; i < array.length; i++) {
                await markSorted(i);
            }
        }

        async function updateBars(arr) {
            const visualArea = document.getElementById('visualizationArea');
            const maxVal = Math.max(...arr);
            
            arr.forEach((val, idx) => {
                const bar = document.getElementById(`bar-${idx}`);
                if (bar) {
                    bar.style.height = `${(val / maxVal) * 300}px`;
                    bar.textContent = val;
                }
            });
            
            await sleep(animationSpeed);
        }

        function sleep(ms) {
            return new Promise(resolve => setTimeout(resolve, ms));
        }

        // Array presets for the Next Array button
        const arrayPresets = [
            [64, 34, 25, 12, 22, 11, 90],
            [45, 67, 23, 89, 12, 56, 78, 34],
            [100, 85, 70, 55, 40, 25, 10],
            [1, 5, 2, 8, 3, 9, 7, 4, 6],
            [33, 66, 99, 11, 44, 77, 22, 88]
        ];
        let currentPresetIndex = 0;

        function nextArray() {
            if (isSorting) return;
            currentPresetIndex = (currentPresetIndex + 1) % arrayPresets.length;
            document.getElementById('arrayInput').value = arrayPresets[currentPresetIndex].join(', ');
            renderArray();
        }

        // Initialize
        renderArray();
        updateComplexity();