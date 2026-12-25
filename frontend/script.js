document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Converter
    const sourceCode = document.getElementById('source-code');
    const targetCode = document.getElementById('target-code');
    const sourceGutter = document.getElementById('source-gutter');
    const targetGutter = document.getElementById('target-gutter');
    const sourceLang = document.getElementById('source-lang');
    const targetLang = document.getElementById('target-lang');
    const sourceFilename = document.getElementById('source-filename');
    const targetFilename = document.getElementById('target-filename');
    const convertBtn = document.getElementById('convert-btn');
    const sampleBtn = document.getElementById('sample-btn');
    const clearBtn = document.getElementById('clear-btn');
    const pasteBtn = document.getElementById('paste-btn');
    const copySourceBtn = document.getElementById('copy-source-btn');
    const copyTargetBtn = document.getElementById('copy-target-btn');
    const downloadSourceBtn = document.getElementById('download-source-btn');
    const downloadBtn = document.getElementById('download-btn');
    const swapBtn = document.getElementById('swap-btn');
    const preserveCommentsCheckbox = document.getElementById('preserve-comments');
    const sourceStats = document.getElementById('source-stats');
    const targetStats = document.getElementById('target-stats');
    const conversionStatus = document.getElementById('conversion-status');
    const loadingOverlay = document.getElementById('loading-overlay');
    const historyCountBadge = document.getElementById('history-count-badge');

    let sessionConversions = 0;
    function incrementConversionCounter() {
        sessionConversions++;
        if (historyCountBadge) historyCountBadge.textContent = sessionConversions;
    }

    // Load user info from localStorage if available
    const savedUser = JSON.parse(localStorage.getItem('codemorph_user') || 'null');
    if (savedUser) {
        const sidebarName = document.getElementById('sidebar-name');
        const sidebarEmail = document.getElementById('sidebar-email');
        const sidebarAvatar = document.getElementById('sidebar-avatar');
        if (sidebarName) sidebarName.textContent = savedUser.name;
        if (sidebarEmail) sidebarEmail.textContent = savedUser.email;
        if (sidebarAvatar) sidebarAvatar.textContent = savedUser.initials;
    }

    // File extensions & default filenames mapping
    const fileExtensions = {
        c: 'c',
        cpp: 'cpp',
        python: 'py',
        java: 'java',
        javascript: 'js'
    };

    function updateFilenames() {
        const srcExt = fileExtensions[sourceLang.value] || 'txt';
        const tgtExt = fileExtensions[targetLang.value] || 'txt';
        if (sourceFilename) {
            sourceFilename.textContent = sourceLang.value === 'java' ? 'Main.java' : `source.${srcExt}`;
        }
        if (targetFilename) {
            targetFilename.textContent = targetLang.value === 'java' ? 'Output.java' : `output.${tgtExt}`;
        }
    }

    // Sample code templates for different languages
    const sampleCodes = {
        python: `# Python sample: Calculate Fibonacci numbers and filter evens
def fibonacci(n):
    fib_sequence = [0, 1]
    for i in range(2, n):
        next_val = fib_sequence[i - 1] + fib_sequence[i - 2]
        fib_sequence.append(next_val)
    return fib_sequence

def filter_even_numbers(numbers):
    evens = []
    for num in numbers:
        if num % 2 == 0:
            evens.append(num)
    return evens

# Main execution
limit = 10
fib_nums = fibonacci(limit)
even_fibs = filter_even_numbers(fib_nums)

print("Fibonacci Sequence:", fib_nums)
print("Even Fibonacci Numbers:", even_fibs)`,

        javascript: `// JavaScript sample: Calculate Fibonacci numbers and filter evens
function fibonacci(n) {
    const fibSequence = [0, 1];
    for (let i = 2; i < n; i++) {
        const nextVal = fibSequence[i - 1] + fibSequence[i - 2];
        fibSequence.push(nextVal);
    }
    return fibSequence;
}

function filterEvenNumbers(numbers) {
    const evens = [];
    for (const num of numbers) {
        if (num % 2 === 0) {
            evens.push(num);
        }
    }
    return evens;
}

// Main execution
const limit = 10;
const fibNums = fibonacci(limit);
const evenFibs = filterEvenNumbers(fibNums);

console.log("Fibonacci Sequence:", fibNums);
console.log("Even Fibonacci Numbers:", evenFibs);`,

        c: `// C sample: Calculate Fibonacci numbers and filter evens
#include <stdio.h>

void fibonacci(int n, int fib[]) {
    fib[0] = 0;
    fib[1] = 1;
    for (int i = 2; i < n; i++) {
        fib[i] = fib[i - 1] + fib[i - 2];
    }
}

int main() {
    int limit = 10;
    int fibNums[10];
    fibonacci(limit, fibNums);

    printf("Fibonacci Sequence: ");
    for (int i = 0; i < limit; i++) {
        printf("%d ", fibNums[i]);
    }
    printf("\\n");

    printf("Even Fibonacci Numbers: ");
    for (int i = 0; i < limit; i++) {
        if (fibNums[i] % 2 == 0) {
            printf("%d ", fibNums[i]);
        }
    }
    printf("\\n");

    return 0;
}`,

        java: `// Java sample: Calculate Fibonacci numbers and filter evens
import java.util.ArrayList;
import java.util.List;

public class FibonacciDemo {
    public static List<Integer> fibonacci(int n) {
        List<Integer> fibSequence = new ArrayList<>();
        fibSequence.add(0);
        fibSequence.add(1);
        for (int i = 2; i < n; i++) {
            int nextVal = fibSequence.get(i - 1) + fibSequence.get(i - 2);
            fibSequence.add(nextVal);
        }
        return fibSequence;
    }

    public static List<Integer> filterEvenNumbers(List<Integer> numbers) {
        List<Integer> evens = new ArrayList<>();
        for (int num : numbers) {
            if (num % 2 == 0) {
                evens.add(num);
            }
        }
        return evens;
    }

    public static void main(String[] args) {
        int limit = 10;
        List<Integer> fibNums = fibonacci(limit);
        List<Integer> evenFibs = filterEvenNumbers(fibNums);

        System.out.println("Fibonacci Sequence: " + fibNums);
        System.out.println("Even Fibonacci Numbers: " + evenFibs);
    }
}`,

        cpp: `// C++ sample: Calculate Fibonacci numbers and filter evens
#include <iostream>
#include <vector>

std::vector<int> fibonacci(int n) {
    std::vector<int> fibSequence = {0, 1};
    for (int i = 2; i < n; i++) {
        int nextVal = fibSequence[i - 1] + fibSequence[i - 2];
        fibSequence.push_back(nextVal);
    }
    return fibSequence;
}

std::vector<int> filterEvenNumbers(const std::vector<int>& numbers) {
    std::vector<int> evens;
    for (int num : numbers) {
        if (num % 2 == 0) {
            evens.push_back(num);
        }
    }
    return evens;
}

int main() {
    int limit = 10;
    std::vector<int> fibNums = fibonacci(limit);
    std::vector<int> evenFibs = filterEvenNumbers(fibNums);

    std::cout << "Fibonacci Sequence: ";
    for (int num : fibNums) std::cout << num << " ";
    std::cout << std::endl;

    return 0;
}`
    };

    // Helper: Update line numbers in the gutter
    function updateLineNumbers(textarea, gutter) {
        const lines = textarea.value.split('\n').length;
        let lineNumbersHTML = '';
        for (let i = 1; i <= lines; i++) {
            lineNumbersHTML += `<div>${i}</div>`;
        }
        gutter.innerHTML = lineNumbersHTML;
    }

    function updateStats(textarea, statsElement) {
        const text = textarea.value;
        const lineCount = text ? text.split('\n').length : 0;
        const charCount = text.length;
        statsElement.textContent = `Lines: ${lineCount} • Characters: ${charCount}`;
    }

    function syncScroll(textarea, gutter) {
        gutter.scrollTop = textarea.scrollTop;
    }

    function enableTabIndent(textarea) {
        textarea.addEventListener('keydown', (e) => {
            if (e.key === 'Tab') {
                e.preventDefault();
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const tabSpaces = '    ';

                textarea.value = textarea.value.substring(0, start) + tabSpaces + textarea.value.substring(end);
                textarea.selectionStart = textarea.selectionEnd = start + tabSpaces.length;

                updateLineNumbers(sourceCode, sourceGutter);
                updateStats(sourceCode, sourceStats);
            }
        });
    }

    function showToast(message, type = 'info') {
        if (window.CodeMorphUI && window.CodeMorphUI.showToast) {
            window.CodeMorphUI.showToast(message, type);
        }
    }

    const errorPanel = document.getElementById('converter-error-panel');
    const errorCountEl = document.getElementById('converter-error-count');
    const errorListEl = document.getElementById('converter-error-list');
    const fixAndConvertBtn = document.getElementById('fix-and-convert-btn');
    const dismissErrorBtn = document.getElementById('dismiss-error-btn');

    function hideErrorPanel() {
        if (errorPanel) errorPanel.classList.add('hidden');
    }

    function detectAndPrepareFixes(code, lang) {
        const lines = code.split('\n');
        const fixedLines = [...lines];
        const errors = [];
        const stack = [];
        const pairs = { '(': ')', '[': ']', '{': '}' };
        const closing = new Set([')', ']', '}']);

        const typos = {
            python: [
                { bad: /\bprnit\s*\(/g, right: 'print(', desc: 'Typo "prnit("', fixDesc: 'Replace with "print("' },
                { bad: /\bpint\s*\(/g, right: 'print(', desc: 'Typo "pint("', fixDesc: 'Replace with "print("' }
            ],
            javascript: [
                { bad: /\bcosole\.log\b/g, right: 'console.log', desc: 'Typo "cosole.log"', fixDesc: 'Replace with "console.log"' },
                { bad: /\bconsol\.log\b/g, right: 'console.log', desc: 'Typo "consol.log"', fixDesc: 'Replace with "console.log"' }
            ],
            c: [
                { bad: /\bpritnf\s*\(/g, right: 'printf(', desc: 'Typo "pritnf("', fixDesc: 'Replace with "printf("' }
            ],
            cpp: [
                { bad: /\bcuot\s*<</g, right: 'cout <<', desc: 'Typo "cuot <<"', fixDesc: 'Replace with "cout <<"' }
            ],
            java: [
                { bad: /\bSystme\.out/g, right: 'System.out', desc: 'Typo "Systme.out"', fixDesc: 'Replace with "System.out"' }
            ]
        };

        for (let i = 0; i < lines.length; i++) {
            const lineNum = i + 1;
            let cur = fixedLines[i];
            const trimmed = cur.trim();
            if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

            // 1. Typo checks
            (typos[lang] || []).forEach(t => {
                if (t.bad.test(cur)) {
                    cur = cur.replace(t.bad, t.right);
                    errors.push({ line: lineNum, message: t.desc, suggestion: t.fixDesc });
                }
            });

            // 2. Unclosed quotes & brackets on line
            let inQuote = null;
            for (let j = 0; j < cur.length; j++) {
                const ch = cur[j];
                if (inQuote) {
                    if (ch === inQuote && cur[j - 1] !== '\\') inQuote = null;
                    continue;
                }
                if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
                    inQuote = ch;
                    continue;
                }
                if (lang === 'python' && ch === '#') break;
                if (lang !== 'python' && ch === '/' && cur[j + 1] === '/') break;
                if (pairs[ch]) stack.push({ ch, line: lineNum });
                else if (closing.has(ch)) {
                    if (stack.length > 0 && pairs[stack[stack.length - 1].ch] === ch) {
                        stack.pop();
                    } else {
                        errors.push({ line: lineNum, message: `Unexpected '${ch}'`, suggestion: `Remove extra '${ch}' on line ${lineNum}` });
                        cur = cur.slice(0, j) + cur.slice(j + 1);
                        j--;
                    }
                }
            }
            if (inQuote) {
                errors.push({ line: lineNum, message: `Unterminated string (${inQuote})`, suggestion: `Add closing ${inQuote} on line ${lineNum}` });
                cur = cur + inQuote;
            }

            // 3. Python missing ':'
            if (lang === 'python') {
                const curTrim = cur.trim();
                if (/^(def|if|elif|else|for|while|class)\b/.test(curTrim) && !curTrim.endsWith(':')) {
                    errors.push({ line: lineNum, message: `Missing ':' at end of block header`, suggestion: `Append ':' on line ${lineNum}` });
                    cur = cur.replace(/\s*$/, ':');
                }
            }

            // 4. C / C++ / Java missing ';'
            if (lang === 'c' || lang === 'cpp' || lang === 'java') {
                const curTrim = cur.trim();
                const skipSemi = /^(#|public\s+class|class\b|if\b|else\b|for\b|while\b|switch\b|using\b.*?;|.*[{};]$)/.test(curTrim);
                if (!skipSemi && !curTrim.endsWith(';') && !curTrim.endsWith(') {')) {
                    errors.push({ line: lineNum, message: `Missing ';' at end of statement`, suggestion: `Append ';' on line ${lineNum}` });
                    cur = cur.replace(/\s*$/, ';');
                }
            }

            fixedLines[i] = cur;
        }

        // Balance any remaining unclosed '(' / '[' / '{' in ascending order
        while (stack.length > 0) {
            const unclosed = stack.pop();
            const expected = pairs[unclosed.ch];
            errors.push({ line: unclosed.line, message: `Unclosed '${unclosed.ch}'`, suggestion: `Add closing '${expected}' at line ${unclosed.line}` });
            const idx = unclosed.line - 1;
            if (fixedLines[idx].trim().endsWith(';') || fixedLines[idx].trim().endsWith(':')) {
                const last = fixedLines[idx].trim().slice(-1);
                fixedLines[idx] = fixedLines[idx].replace(new RegExp(`\\${last}\\s*$`), `${expected}${last}`);
            } else {
                fixedLines[idx] = fixedLines[idx] + expected;
            }
        }

        errors.sort((a, b) => a.line - b.line);
        return { errors, fixedCode: fixedLines.join('\n') };
    }

    function showErrorPanel(errors, fixedCode) {
        if (!errorPanel || !errorListEl) return;
        errorCountEl.textContent = `${errors.length} Error${errors.length > 1 ? 's' : ''} Found`;
        errorListEl.innerHTML = '';
        errors.forEach(err => {
            const li = document.createElement('li');
            const strong = document.createElement('strong');
            strong.textContent = `Line ${err.line}: `;
            const msg = document.createTextNode(`${err.message} → `);
            const sug = document.createElement('span');
            sug.className = 'converter-error-suggestion';
            sug.textContent = `Suggestion: ${err.suggestion}`;
            li.appendChild(strong);
            li.appendChild(msg);
            li.appendChild(sug);
            errorListEl.appendChild(li);
        });
        errorPanel.dataset.fixedCode = fixedCode;
        errorPanel.classList.remove('hidden');
    }

    async function convertCode(skipErrorCheck = false) {
        const code = sourceCode.value;
        const fromLang = sourceLang.value;
        const toLang = targetLang.value;
        const preserveComments = preserveCommentsCheckbox ? preserveCommentsCheckbox.checked : true;

        if (!code.trim()) {
            hideErrorPanel();
            showToast('Please enter or paste code to convert.', 'warning');
            sourceCode.focus();
            return;
        }

        if (fromLang === toLang) {
            hideErrorPanel();
            showToast('Source and Target languages are identical.', 'info');
            targetCode.value = code;
            updateLineNumbers(targetCode, targetGutter);
            updateStats(targetCode, targetStats);
            conversionStatus.textContent = 'Identical Lang';
            conversionStatus.className = 'status-pill status-ready';
            return;
        }

        const api = window.CodeMorphAPI;
        if (api && api.isBackendAvailable()) {
            hideErrorPanel();
            loadingOverlay.classList.remove('hidden');
            conversionStatus.textContent = 'Converting...';
            conversionStatus.className = 'status-pill status-converting';
            convertBtn.disabled = true;

            const startTime = performance.now();
            const res = await api.request('/api/convert', {
                method: 'POST',
                body: JSON.stringify({
                    code,
                    sourceLanguage: fromLang,
                    targetLanguage: toLang,
                    preserveComments,
                    skipErrorCheck
                })
            });

            if (!res.offline) {
                loadingOverlay.classList.add('hidden');
                convertBtn.disabled = false;

                if (res.status === 422 && res.data?.status === 'errors_found') {
                    const errs = res.data.errors || [];
                    showErrorPanel(errs, res.data.fixedCode || code);
                    conversionStatus.textContent = errs.length ? `Error (Line ${errs[0].line})` : 'Syntax Error';
                    conversionStatus.className = 'status-pill status-error';
                    showToast(`Found ${errs.length} error(s) in ${fromLang.toUpperCase()} code — review suggestion or click Auto-Fix & Convert.`, 'error');
                    return;
                }

                if (res.ok && typeof res.data?.outputCode === 'string') {
                    const elapsed = res.data.executionTimeMs || Math.max(12, Math.round(performance.now() - startTime));
                    targetCode.value = res.data.outputCode;
                    updateLineNumbers(targetCode, targetGutter);
                    updateStats(targetCode, targetStats);
                    conversionStatus.textContent = `Converted (${elapsed}ms)`;
                    conversionStatus.className = 'status-pill status-converted';
                    incrementConversionCounter();
                    showToast(`Converted ${fromLang.toUpperCase()} to ${toLang.toUpperCase()}!`, 'success');
                    return;
                }

                conversionStatus.textContent = 'Error';
                conversionStatus.className = 'status-pill status-error';
                showToast(res.data?.error || 'Conversion failed.', 'error');
                return;
            }
            loadingOverlay.classList.add('hidden');
            convertBtn.disabled = false;
        }

        if (!skipErrorCheck) {
            const { errors, fixedCode } = detectAndPrepareFixes(code, fromLang);
            if (errors.length > 0) {
                showErrorPanel(errors, fixedCode);
                conversionStatus.textContent = `Error (Line ${errors[0].line})`;
                conversionStatus.className = 'status-pill status-error';
                showToast(`Found ${errors.length} error(s) in ${fromLang.toUpperCase()} code — review suggestion or click Auto-Fix & Convert.`, 'error');
                return;
            }
        }
        hideErrorPanel();

        loadingOverlay.classList.remove('hidden');
        conversionStatus.textContent = 'Converting...';
        conversionStatus.className = 'status-pill status-converting';
        convertBtn.disabled = true;

        const startTime = performance.now();

        setTimeout(() => {
            const converted = performMockTranspilation(code, fromLang, toLang, preserveComments);
            const elapsed = Math.max(12, Math.round(performance.now() - startTime));

            targetCode.value = converted;
            updateLineNumbers(targetCode, targetGutter);
            updateStats(targetCode, targetStats);

            loadingOverlay.classList.add('hidden');
            conversionStatus.textContent = `Converted (${elapsed}ms)`;
            conversionStatus.className = 'status-pill status-converted';
            convertBtn.disabled = false;
            incrementConversionCounter();

            showToast(`Converted ${fromLang.toUpperCase()} to ${toLang.toUpperCase()}!`, 'success');
        }, 350);
    }

    function performMockTranspilation(inputCode, from, to, preserveComments = true) {
        if (sampleCodes[from] && inputCode.trim() === sampleCodes[from].trim() && preserveComments) {
            if (sampleCodes[to]) {
                return sampleCodes[to];
            }
        }

        const lines = inputCode.split('\n');
        const convertedLines = [];
        const dateStr = new Date().toLocaleDateString();

        if (preserveComments) {
            convertedLines.push(`// Converted from: ${from.toUpperCase()} to ${to.toUpperCase()}`);
            convertedLines.push(`// Generated via CodeMorph on ${dateStr}`);
            convertedLines.push(``);
        }

        if (to === 'java') {
            convertedLines.push(`import java.util.*;\n`);
            convertedLines.push(`public class Output {\n    public static void main(String[] args) {`);
        } else if (to === 'c') {
            convertedLines.push(`#include <stdio.h>\n`);
            convertedLines.push(`int main() {`);
        } else if (to === 'cpp') {
            convertedLines.push(`#include <iostream>\n#include <vector>\n#include <string>\n`);
            convertedLines.push(`int main() {`);
        }

        for (let line of lines) {
            let converted = line;

            if (!preserveComments && (converted.trim().startsWith('#') || converted.trim().startsWith('//'))) {
                continue;
            }

            if (from === 'python' && converted.trim().startsWith('#')) {
                converted = converted.replace('#', '//');
            } else if ((to === 'python') && converted.trim().startsWith('//')) {
                converted = converted.replace('//', '#');
            }

            if (to === 'javascript') {
                converted = converted.replace(/\bprint\s*\((.*?)\)/g, 'console.log($1)');
                converted = converted.replace(/True\b/g, 'true');
                converted = converted.replace(/False\b/g, 'false');
                converted = converted.replace(/None\b/g, 'null');
            } else if (to === 'python') {
                converted = converted.replace(/\bconsole\.log\s*\((.*?)\);?/g, 'print($1)');
                converted = converted.replace(/\btrue\b/g, 'True');
                converted = converted.replace(/\bfalse\b/g, 'False');
                converted = converted.replace(/\bnull\b/g, 'None');
                converted = converted.replace(/\bconst\s+|\blet\s+|\bvar\s+/g, '');
                converted = converted.replace(/;$/g, '');
            } else if (to === 'java') {
                converted = converted.replace(/\bprint\s*\((.*?)\)/g, 'System.out.println($1);');
                converted = converted.replace(/\bconsole\.log\s*\((.*?)\);?/g, 'System.out.println($1);');
            } else if (to === 'c') {
                converted = converted.replace(/\bprint\s*\((.*?)\)/g, 'printf("%s\\n", $1);');
                converted = converted.replace(/\bconsole\.log\s*\((.*?)\);?/g, 'printf("%s\\n", $1);');
            } else if (to === 'cpp') {
                converted = converted.replace(/\bprint\s*\((.*?)\)/g, 'std::cout << $1 << std::endl;');
                converted = converted.replace(/\bconsole\.log\s*\((.*?)\);?/g, 'std::cout << $1 << std::endl;');
            }

            if (from === 'python' && to === 'javascript') {
                const defMatch = converted.match(/^(\s*)def\s+([a-zA-Z0-9_]+)\s*\((.*?)\)\s*:/);
                if (defMatch) {
                    converted = `${defMatch[1]}function ${defMatch[2]}(${defMatch[3]}) {`;
                }
            }

            if (['java', 'c', 'cpp'].includes(to)) {
                converted = '        ' + converted;
            }

            convertedLines.push(converted);
        }

        if (to === 'java') {
            convertedLines.push(`    }\n}`);
        } else if (to === 'c' || to === 'cpp') {
            convertedLines.push(`    return 0;\n}`);
        }

        return convertedLines.join('\n');
    }

    function loadSampleCode() {
        const lang = sourceLang.value;
        const sample = sampleCodes[lang] || sampleCodes['python'];
        sourceCode.value = sample;
        updateLineNumbers(sourceCode, sourceGutter);
        updateStats(sourceCode, sourceStats);
        showToast(`Loaded ${lang.toUpperCase()} sample code!`, 'info');
    }

    function copyText(text, successMsg) {
        if (!text.trim()) {
            showToast('Nothing to copy!', 'warning');
            return;
        }
        if (window.CodeMorphUI && window.CodeMorphUI.copyToClipboard) {
            window.CodeMorphUI.copyToClipboard(text, successMsg);
            return;
        }
        const temp = document.createElement('textarea');
        temp.value = text;
        temp.setAttribute('readonly', '');
        temp.style.position = 'fixed';
        temp.style.left = '-9999px';
        document.body.appendChild(temp);
        temp.select();
        temp.setSelectionRange(0, text.length);
        const ok = document.execCommand('copy');
        document.body.removeChild(temp);
        showToast(ok ? successMsg : 'Clipboard blocked — press Ctrl+C.', ok ? 'success' : 'warning');
    }

    async function pasteFromClipboard() {
        if (window.CodeMorphUI && window.CodeMorphUI.pasteIntoInput) {
            await window.CodeMorphUI.pasteIntoInput(sourceCode, !sourceCode.value.trim());
            updateLineNumbers(sourceCode, sourceGutter);
            updateStats(sourceCode, sourceStats);
            return;
        }
        sourceCode.focus();
        showToast('Use Ctrl+V to paste into the editor.', 'info');
    }

    function downloadCodeFile(codeText, lang, prefix, emptyMsg) {
        const code = codeText.trim();
        if (!code) {
            showToast(emptyMsg, 'warning');
            return;
        }

        const ext = fileExtensions[lang] || 'txt';
        const filename = `${prefix}_${Date.now()}.${ext}`;

        const blob = new Blob([codeText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        showToast(`Downloaded as ${filename}!`, 'success');
    }

    function syncTargetOptions() {
        const src = sourceLang.value;
        let firstValid = null;
        Array.from(targetLang.options).forEach(opt => {
            const same = opt.value === src;
            opt.hidden = same;
            opt.disabled = same;
            if (!same && !firstValid) firstValid = opt.value;
        });
        if (targetLang.value === src && firstValid) {
            targetLang.value = firstValid;
        }
        updateFilenames();
    }

    function swapLanguages() {
        const currentSource = sourceLang.value;
        const currentTarget = targetLang.value;

        Array.from(targetLang.options).forEach(opt => {
            opt.hidden = false;
            opt.disabled = false;
        });
        sourceLang.value = currentTarget;
        targetLang.value = currentSource;
        syncTargetOptions();

        if (targetCode.value.trim()) {
            const temp = sourceCode.value;
            sourceCode.value = targetCode.value;
            targetCode.value = temp;

            updateLineNumbers(sourceCode, sourceGutter);
            updateLineNumbers(targetCode, targetGutter);
            updateStats(sourceCode, sourceStats);
            updateStats(targetCode, targetStats);
        }

        showToast(`Swapped: ${currentTarget.toUpperCase()} ⇄ ${currentSource.toUpperCase()}`, 'info');
    }

    async function clearEditor() {
        if (sourceCode.value.trim() || targetCode.value.trim()) {
            const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
                ? await window.CodeMorphUI.confirmAction({
                    title: 'Clear Converter Code',
                    message: 'Clear both source input and converted output code from the editor?',
                    confirmText: 'Clear Code'
                })
                : true;
            if (!ok) return;
        }
        sourceCode.value = '';
        targetCode.value = '';
        updateLineNumbers(sourceCode, sourceGutter);
        updateLineNumbers(targetCode, targetGutter);
        updateStats(sourceCode, sourceStats);
        updateStats(targetCode, targetStats);
        conversionStatus.textContent = 'Waiting for Input';
        conversionStatus.className = 'status-pill status-ready';
        hideErrorPanel();
        showToast('Editors cleared!', 'info');
    }

    // Event Listeners
    if (fixAndConvertBtn) {
        fixAndConvertBtn.addEventListener('click', () => {
            const fixed = errorPanel && errorPanel.dataset.fixedCode;
            if (fixed !== undefined) {
                sourceCode.value = fixed;
                updateLineNumbers(sourceCode, sourceGutter);
                updateStats(sourceCode, sourceStats);
                showToast('Applied suggested fixes to source code!', 'info');
            }
            convertCode(true);
        });
    }
    if (dismissErrorBtn) {
        dismissErrorBtn.addEventListener('click', hideErrorPanel);
    }

    sourceCode.addEventListener('input', () => {
        hideErrorPanel();
        updateLineNumbers(sourceCode, sourceGutter);
        updateStats(sourceCode, sourceStats);
    });

    targetCode.addEventListener('input', () => {
        updateLineNumbers(targetCode, targetGutter);
        updateStats(targetCode, targetStats);
    });

    sourceCode.addEventListener('scroll', () => syncScroll(sourceCode, sourceGutter));
    targetCode.addEventListener('scroll', () => syncScroll(targetCode, targetGutter));

    enableTabIndent(sourceCode);

    // Keyboard shortcut: Ctrl+Enter or Cmd+Enter to convert
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            e.preventDefault();
            convertCode();
        }
    });

    convertBtn.addEventListener('click', () => convertCode(false));
    sampleBtn.addEventListener('click', loadSampleCode);
    clearBtn.addEventListener('click', clearEditor);
    swapBtn.addEventListener('click', swapLanguages);
    if (downloadSourceBtn) {
        downloadSourceBtn.addEventListener('click', () => {
            downloadCodeFile(sourceCode.value, sourceLang.value, 'source_code', 'No input code to download!');
        });
    }
    downloadBtn.addEventListener('click', () => {
        downloadCodeFile(targetCode.value, targetLang.value, 'converted_code', 'No converted code to download!');
    });
    if (pasteBtn) pasteBtn.addEventListener('click', pasteFromClipboard);

    copySourceBtn.addEventListener('click', () => {
        copyText(sourceCode.value, 'Source code copied to clipboard!');
    });

    copyTargetBtn.addEventListener('click', () => {
        copyText(targetCode.value, 'Converted code copied to clipboard!');
    });

    sourceLang.addEventListener('change', () => {
        syncTargetOptions();
        showToast(`Source language: ${sourceLang.value.toUpperCase()}`, 'info');
    });

    targetLang.addEventListener('change', () => {
        updateFilenames();
        showToast(`Target language: ${targetLang.value.toUpperCase()}`, 'info');
    });

    // Load code transferred from Virtual IDE if present
    const ideTransfer = JSON.parse(sessionStorage.getItem('codemorph_converter_transfer') || 'null');
    if (ideTransfer && ideTransfer.code) {
        if (ideTransfer.lang && fileExtensions[ideTransfer.lang]) {
            sourceLang.value = ideTransfer.lang;
            if (targetLang.value === sourceLang.value) {
                targetLang.value = sourceLang.value === 'python' ? 'cpp' : 'python';
            }
        }
        sourceCode.value = ideTransfer.code;
        sessionStorage.removeItem('codemorph_converter_transfer');
        showToast('Loaded code from Virtual IDE! Click Convert Code.', 'info');
    }

    // Initialize
    syncTargetOptions();
    updateLineNumbers(sourceCode, sourceGutter);
    updateLineNumbers(targetCode, targetGutter);
    updateStats(sourceCode, sourceStats);
    updateStats(targetCode, targetStats);
});
