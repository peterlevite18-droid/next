// Password generator script
(function () {
    const lengthEl = document.getElementById('pw-length');
    const lowerEl = document.getElementById('pw-lower');
    const upperEl = document.getElementById('pw-upper');
    const numbersEl = document.getElementById('pw-numbers');
    const symbolsEl = document.getElementById('pw-symbols');
    const generateBtn = document.getElementById('generate-pw');
    const outputEl = document.getElementById('pw-output');
    const copyBtn = document.getElementById('copy-pw');

    const LOWER = 'abcdefghijklmnopqrstuvwxyz';
    const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const NUMBERS = '0123456789';
    const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.<>/?~`|\\';

    function getRandomInt(max) {
        // secure random using crypto where available
        if (window.crypto && window.crypto.getRandomValues) {
            const array = new Uint32Array(1);
            window.crypto.getRandomValues(array);
            return array[0] % max;
        }
        return Math.floor(Math.random() * max);
    }

    function generatePassword(length, sets) {
        if (!sets.length) return '';
        let all = sets.join('');
        // guarantee at least one char from each selected set
        const guaranteed = sets.map(s => s[getRandomInt(s.length)]);
        const remainingLength = Math.max(0, length - guaranteed.length);
        const result = [];
        for (let i = 0; i < remainingLength; i++) {
            result.push(all[getRandomInt(all.length)]);
        }
        // insert guaranteed chars at random positions
        guaranteed.forEach(ch => {
            const pos = result.length ? getRandomInt(result.length + 1) : 0;
            result.splice(pos, 0, ch);
        });
        return result.join('');
    }

    function onGenerate() {
        const length = Math.min(128, Math.max(4, parseInt(lengthEl.value, 10) || 16));
        const sets = [];
        if (lowerEl.checked) sets.push(LOWER);
        if (upperEl.checked) sets.push(UPPER);
        if (numbersEl.checked) sets.push(NUMBERS);
        if (symbolsEl.checked) sets.push(SYMBOLS);
        if (!sets.length) {
            outputEl.value = '';
            outputEl.placeholder = 'Select at least one character type';
            return;
        }
        outputEl.value = generatePassword(length, sets);
    }

    async function onCopy() {
        const text = outputEl.value;
        if (!text) return;
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.left = '-9999px';
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            }
            copyBtn.textContent = 'Copied';
            setTimeout(() => { copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i>'; }, 1500);
        } catch (e) {
            console.error('Copy failed', e);
        }
    }

    generateBtn.addEventListener('click', onGenerate);
    copyBtn.addEventListener('click', onCopy);
})();
