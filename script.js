const container = document.getElementById('array-container');
const [genBtn, sortBtn, algoSel, sizeSlider, sizeVal, delaySlider, delayVal, compDisp, swapDisp, timeDisp, currAlgo, bogoBtn] = 
    ['generate-btn', 'sort-btn', 'algorithm-select', 'array-size', 'array-size-value', 'delay-slider', 'delay-value', 'comparisons', 'swaps', 'time-taken', 'current-algorithm', 'bogo-array-btn']
    .map(id => document.getElementById(id));

let array = [], delay = 100, comps = 0, swaps = 0, start = 0;

// define short funcs (sleep which pauses and getBars which gets bar elements)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const getBars = () => document.getElementsByClassName('bar');

// updates the comparison and swap counters on the screen
function updateStats(c = 0, s = 0) {
    if(c) compDisp.textContent = (comps += c);
    if(s) swapDisp.textContent = (swaps += s);
}

// generates a new array of a given size and displays it
function generateArray(size = 20) {
    array = []; container.innerHTML = '';
    comps = swaps = 0; compDisp.textContent = swapDisp.textContent = '0';
    timeDisp.textContent = '0ms'; currAlgo.textContent = '-';
    for (let i = 0; i < size; i++) {
        const val = Math.floor(Math.random() * 100) + 5;
        array.push(val);
        const bar = document.createElement('div');
        bar.className = 'bar';
        Object.assign(bar.style, { height: `${val * 3}px`, width: `${Math.max(800 / size - 4, 8)}px` });
        container.appendChild(bar);
    }
}

// swaps two elements in the array and updates their visual representation
async function swap(bars, i, j) {
    updateStats(0, 1);
    [bars[i].style.height, bars[j].style.height] = [`${array[j] * 3}px`, `${array[i] * 3}px`];
    bars[i].classList.add('swapping'); bars[j].classList.add('swapping');
    await sleep(delay);
    bars[i].classList.remove('swapping'); bars[j].classList.remove('swapping');
    [array[i], array[j]] = [array[j], array[i]];
}

// sorts the array using the bubble sort algorithm
async function bubbleSort() {
    const bars = getBars();
    for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            bars[j].classList.add('comparing'); bars[j+1].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[j] > array[j+1]) await swap(bars, j, j+1);
            bars[j].classList.remove('comparing'); bars[j+1].classList.remove('comparing');
        }
        bars[array.length - i - 1].classList.add('sorted');
    }
    if(bars[0]) bars[0].classList.add('sorted');
}

// sorts the array using the selection sort algorithm
async function selectionSort() {
    const bars = getBars();
    for (let i = 0; i < array.length; i++) {
        let min = i;
        bars[i].classList.add('comparing');
        for (let j = i + 1; j < array.length; j++) {
            bars[j].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[j] < array[min]) {
                if (min !== i) bars[min].classList.remove('swapping');
                min = j; bars[min].classList.add('swapping');
            } else bars[j].classList.remove('comparing');
        }
        if (min !== i) await swap(bars, i, min);
        bars[min].classList.remove('swapping'); bars[i].classList.remove('comparing'); bars[i].classList.add('sorted');
    }
}

// sorts the array using the insertion sort algorithm
async function insertionSort() {
    const bars = getBars();
    bars[0].classList.add('sorted');
    for (let i = 1; i < array.length; i++) {
        let key = array[i], j = i - 1;
        bars[i].classList.add('comparing'); await sleep(delay);
        while (j >= 0) {
            updateStats(1); bars[j].classList.add('comparing'); await sleep(delay);
            if (array[j] > key) {
                array[j+1] = array[j];
                bars[j+1].style.height = `${array[j+1]*3}px`;
                bars[j+1].classList.add('swapping'); updateStats(0, 1);
                await sleep(delay);
                bars[j+1].classList.remove('swapping'); bars[j].classList.remove('comparing');
                j--;
            } else {
                bars[j].classList.remove('comparing'); break;
            }
        }
        array[j+1] = key; bars[j+1].style.height = `${key*3}px`;
        bars[i].classList.remove('comparing'); bars[i].classList.add('sorted');
    }
}

// sorts the array using the quick sort algorithm
async function quickSort(s = 0, e = array.length - 1) {
    if (s >= e) return;
    const p = await partition(s, e);
    await quickSort(s, p - 1); await quickSort(p + 1, e);
    for (let i = s; i <= e; i++) getBars()[i].classList.add('sorted');
}

// partitions the array for the quick sort algorithm
async function partition(s, e) {
    const bars = getBars(), pivot = array[e];
    bars[e].classList.add('pivot');
    let i = s - 1;
    for (let j = s; j < e; j++) {
        bars[j].classList.add('comparing'); updateStats(1); await sleep(delay);
        if (array[j] < pivot) { i++; if (i !== j) await swap(bars, i, j); }
        bars[j].classList.remove('comparing');
    }
    if (i + 1 !== e) await swap(bars, i + 1, e);
    bars[e].classList.remove('pivot');
    return i + 1;
}

// sorts the array using the merge sort algorithm
async function mergeSort(s = 0, e = array.length - 1) {
    if (s >= e) return;
    const mid = Math.floor((s + e) / 2);
    await mergeSort(s, mid); await mergeSort(mid + 1, e);
    await merge(s, mid, e);
}

// merges two subarrays for the merge sort algorithm
async function merge(s, mid, e) {
    const bars = getBars(), left = array.slice(s, mid + 1), right = array.slice(mid + 1, e + 1);
    let i = 0, j = 0, k = s;
    for (let x = s; x <= e; x++) bars[x].classList.add('merged');
    while (i < left.length && j < right.length) {
        updateStats(1); bars[k].classList.add('comparing'); await sleep(delay);
        array[k] = left[i] <= right[j] ? left[i++] : right[j++];
        bars[k].style.height = `${array[k]*3}px`; bars[k].classList.remove('comparing'); updateStats(0, 1); k++;
    }
    while (i < left.length || j < right.length) {
        array[k] = i < left.length ? left[i++] : right[j++];
        bars[k].style.height = `${array[k]*3}px`; updateStats(0, 1); k++;
    }
    for (let x = s; x <= e; x++) {
        bars[x].classList.remove('merged');
        if (s === 0 && e === array.length - 1) bars[x].classList.add('sorted');
    }
}

// sorts the array using the heap sort algorithm
async function heapSort() {
    const bars = getBars(), n = array.length;
    for (let i = Math.floor(n/2)-1; i >= 0; i--) await heapify(n, i);
    for (let i = n-1; i > 0; i--) {
        await swap(bars, 0, i); bars[i].classList.add('sorted'); await heapify(i, 0);
    }
    bars[0].classList.add('sorted');
}

// helper function to maintain the heap property for heap sort
async function heapify(n, i) {
    const bars = getBars();
    let largest = i, l = 2*i+1, r = 2*i+2;
    bars[i].classList.add('heap');
    for (let idx of [l, r]) {
        if (idx < n) {
            bars[idx].classList.add('comparing'); updateStats(1); await sleep(delay);
            if (array[idx] > array[largest]) largest = idx;
            bars[idx].classList.remove('comparing');
        }
    }
    bars[i].classList.remove('heap');
    if (largest !== i) { await swap(bars, i, largest); await heapify(n, largest); }
}

// sorts the array using the shell sort algorithm
async function shellSort() {
    const bars = getBars(), n = array.length;
    for (let gap = Math.floor(n/2); gap > 0; gap = Math.floor(gap/2)) {
        for (let i = gap; i < n; i++) {
            let temp = array[i], j = i;
            bars[i].classList.add('gap');
            while (j >= gap) {
                bars[j].classList.add('comparing'); bars[j-gap].classList.add('comparing');
                updateStats(1); await sleep(delay);
                if (array[j-gap] > temp) {
                    array[j] = array[j-gap]; bars[j].style.height = `${array[j]*3}px`;
                    updateStats(0, 1); bars[j].classList.add('swapping'); await sleep(delay);
                    bars[j].classList.remove('swapping'); j -= gap;
                } else {
                    bars[j].classList.remove('comparing'); bars[j-gap].classList.remove('comparing'); break;
                }
                bars[j+gap].classList.remove('comparing'); bars[j].classList.remove('comparing');
            }
            array[j] = temp; bars[j].style.height = `${temp*3}px`; bars[i].classList.remove('gap');
        }
    }
    for(let i=0; i<n; i++) bars[i].classList.add('sorted');
}

// sorts the array using the cocktail shaker sort algorithm
async function cocktailSort() {
    const bars = getBars();
    let l = 0, r = array.length - 1, swapped = true;
    while (swapped && l < r) {
        swapped = false;
        for (let i = l; i < r; i++) {
            bars[i].classList.add('comparing'); bars[i+1].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[i] > array[i+1]) { await swap(bars, i, i+1); swapped = true; }
            bars[i].classList.remove('comparing'); bars[i+1].classList.remove('comparing');
        }
        bars[r--].classList.add('sorted');
        if (!swapped) break;
        for (let i = r; i > l; i--) {
            bars[i].classList.add('comparing'); bars[i-1].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[i] < array[i-1]) { await swap(bars, i, i-1); swapped = true; }
            bars[i].classList.remove('comparing'); bars[i-1].classList.remove('comparing');
        }
        bars[l++].classList.add('sorted');
    }
    for(let k=l; k<=r; k++) bars[k].classList.add('sorted');
}

// sorts the array using the gnome sort algorithm
async function gnomeSort() {
    const bars = getBars();
    let i = 0;
    while (i < array.length) {
        if (i === 0) i++;
        else {
            bars[i].classList.add('comparing'); bars[i-1].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[i] >= array[i-1]) {
                bars[i].classList.remove('comparing'); bars[i-1].classList.remove('comparing'); i++;
            } else {
                await swap(bars, i, i-1);
                bars[i].classList.remove('comparing'); bars[i-1].classList.remove('comparing'); i--;
            }
        }
    }
    for(let k=0; k<array.length; k++) bars[k].classList.add('sorted');
}

// sorts the array using the comb sort algorithm
async function combSort() {
    const bars = getBars();
    let gap = array.length, swapped = true;
    while (gap > 1 || swapped) {
        gap = Math.max(1, Math.floor(gap / 1.3));
        swapped = false;
        for (let i = 0; i + gap < array.length; i++) {
            bars[i].classList.add('comparing'); bars[i+gap].classList.add('comparing');
            updateStats(1); await sleep(delay);
            if (array[i] > array[i+gap]) { await swap(bars, i, i+gap); swapped = true; }
            bars[i].classList.remove('comparing'); bars[i+gap].classList.remove('comparing');
        }
    }
    for(let k=0; k<array.length; k++) bars[k].classList.add('sorted');
}

// sorts the array using the radix sort algorithm
async function radixSort() {
    const max = Math.max(...array);
    for (let exp = 1; Math.floor(max / exp) > 0; exp *= 10) await radixCountingSort(exp);
    for(let k=0; k<array.length; k++) getBars()[k].classList.add('sorted');
}

// helper for radix sort that uses counting sort for each digit
async function radixCountingSort(exp) {
    const bars = getBars(), n = array.length, output = new Array(n), count = new Array(10).fill(0);
    for (let i = 0; i < n; i++) {
        bars[i].classList.add('comparing'); await sleep(delay/4);
        count[Math.floor(array[i]/exp)%10]++;
        bars[i].classList.remove('comparing');
    }
    for (let i = 1; i < 10; i++) count[i] += count[i-1];
    for (let i = n - 1; i >= 0; i--) {
        bars[i].classList.add('swapping'); await sleep(delay);
        output[count[Math.floor(array[i]/exp)%10] - 1] = array[i];
        count[Math.floor(array[i]/exp)%10]--;
        bars[i].classList.remove('swapping'); updateStats(0, 1);
    }
    for (let i = 0; i < n; i++) {
        array[i] = output[i]; bars[i].style.height = `${array[i]*3}px`;
        bars[i].classList.add('merged'); await sleep(delay/2); bars[i].classList.remove('merged');
    }
}

// sorts the array using the counting sort algorithm
async function countingSort() {
    const bars = getBars(), max = Math.max(...array), min = Math.min(...array);
    const range = max - min + 1, count = new Array(range).fill(0), output = new Array(array.length);
    for (let i = 0; i < array.length; i++) {
        bars[i].classList.add('comparing'); await sleep(delay/2);
        count[array[i] - min]++;
        bars[i].classList.remove('comparing');
    }
    for (let i = 1; i < range; i++) count[i] += count[i-1];
    for (let i = array.length - 1; i >= 0; i--) {
        bars[i].classList.add('swapping'); await sleep(delay);
        output[count[array[i] - min] - 1] = array[i];
        count[array[i] - min]--;
        bars[i].classList.remove('swapping'); updateStats(0, 1);
    }
    for (let i = 0; i < array.length; i++) {
        array[i] = output[i]; bars[i].style.height = `${array[i]*3}px`;
        bars[i].classList.add('sorted'); await sleep(delay/2);
    }
}

// sorts the array by repeatedly shuffling it until its sorted
async function bogoSort() {
    const bars = getBars();
    let attempts = 0;
    if (array.length > 8 && !confirm("Bogo Sort on >8 elements is slow. Continue?")) return;
    while (!isSorted() && attempts++ < 1000) {
        await shuffleArray();
        await sleep(Math.max(delay/4, 10));
    }
    if (attempts >= 1000) alert("Bogo Sort gave up!");
    else for(let i=0; i<array.length; i++) { bars[i].classList.add('sorted'); await sleep(50); }
}

// checks if the array is sorted
function isSorted() {
    for (let i = 0; i < array.length - 1; i++) {
        updateStats(1);
        if (array[i] > array[i+1]) return false;
    }
    return true;
}

// shuffles the array randomly using the fisher yates algorithm
async function shuffleArray() {
    const bars = getBars();
    for(let b of bars) b.classList.add('shuffling');
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        if (i !== j) {
            [bars[i].style.height, bars[j].style.height] = [`${array[j]*3}px`, `${array[i]*3}px`];
            [array[i], array[j]] = [array[j], array[i]];
            updateStats(0, 1);
        }
    }
    await sleep(delay);
    for(let b of bars) b.classList.remove('shuffling');
}

// event listeners
algoSel.addEventListener('change', () => bogoBtn.style.display = algoSel.value === 'bogo' ? 'inline-block' : 'none');
genBtn.addEventListener('click', () => generateArray(parseInt(sizeSlider.value)));
bogoBtn.addEventListener('click', () => generateArray(Math.floor(Math.random()*4)+3));
sizeSlider.addEventListener('input', e => sizeVal.textContent = e.target.value);
delaySlider.addEventListener('input', e => { delay = parseFloat(e.target.value); delayVal.textContent = delay + 'ms'; });

// starts the sorting process when the sort button is clicked
sortBtn.addEventListener('click', async () => {
    const algo = algoSel.value;
    comps = swaps = 0; compDisp.textContent = swapDisp.textContent = '0';
    start = performance.now(); currAlgo.textContent = algoSel.options[algoSel.selectedIndex].text;
    [genBtn, sortBtn, algoSel, sizeSlider, delaySlider].forEach(el => el.disabled = true);
    
    const algos = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, quick: quickSort, merge: mergeSort, heap: heapSort, shell: shellSort, cocktail: cocktailSort, gnome: gnomeSort, comb: combSort, radix: radixSort, counting: countingSort, bogo: bogoSort };
    if (algos[algo]) await algos[algo]();
    
    timeDisp.textContent = Math.round(performance.now() - start) + 'ms';
    [genBtn, sortBtn, algoSel, sizeSlider, delaySlider].forEach(el => el.disabled = false);
});

// initial array generation on page load
generateArray(20);
