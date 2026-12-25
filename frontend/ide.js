// CodeMorph - Virtual IDE Script (Editor + Working Terminal Sandbox)

document.addEventListener('DOMContentLoaded', () => {
    const ideLang = document.getElementById('ide-lang');
    const ideFilename = document.getElementById('ide-filename');
    const ideCode = document.getElementById('ide-code');
    const ideGutter = document.getElementById('ide-gutter');
    const ideStats = document.getElementById('ide-stats');
    const ideStatus = document.getElementById('ide-status');
    const ideConsole = document.getElementById('ide-console');
    const consoleMeta = document.getElementById('console-meta');
    const ideStdin = document.getElementById('ide-stdin');
    const terminalPromptPrefix = document.getElementById('terminal-prompt-prefix');
    const terminalCmdInput = document.getElementById('terminal-cmd-input');

    const runCodeBtn = document.getElementById('run-code-btn');
    const ideSampleBtn = document.getElementById('ide-sample-btn');
    const ideConvertBtn = document.getElementById('ide-convert-btn');
    const ideDownloadBtn = document.getElementById('ide-download-btn');
    const ideCopyBtn = document.getElementById('ide-copy-btn');
    const ideClearBtn = document.getElementById('ide-clear-btn');
    const clearConsoleBtn = document.getElementById('clear-console-btn');

    function showToast(message, type = 'info') {
        if (window.CodeMorphUI && window.CodeMorphUI.showToast) {
            window.CodeMorphUI.showToast(message, type);
        }
    }

    const savedUser = JSON.parse(localStorage.getItem('codemorph_user') || 'null');
    if (savedUser) {
        const sidebarName = document.getElementById('sidebar-name');
        const sidebarEmail = document.getElementById('sidebar-email');
        const sidebarAvatar = document.getElementById('sidebar-avatar');
        if (sidebarName) sidebarName.textContent = savedUser.name;
        if (sidebarEmail) sidebarEmail.textContent = savedUser.email;
        if (sidebarAvatar) sidebarAvatar.textContent = savedUser.initials;
    }

    const fileExtensions = {
        c: 'c',
        cpp: 'cpp',
        python: 'py',
        java: 'java',
        javascript: 'js'
    };

    const samplePrograms = {
        python: `def greet(name):\n    return f"Hello from CodeMorph IDE, {name}!"\n\nprint(greet("Developer"))\nprint("2 + 3 =", 2 + 3)\nprint("Squares:", [1, 4, 9, 16])`,
        javascript: `function greet(name) {\n  return \`Hello from CodeMorph IDE, \${name}!\`;\n}\n\nconsole.log(greet("Developer"));\nconsole.log("Sum:", 12 + 8);\nconsole.log("Items:", [10, 20, 30].join(", "));`,
        c: `#include <stdio.h>\n\nint main() {\n    int sum = 12 + 8;\n    printf("Hello from CodeMorph C Sandbox!\\n");\n    printf("Sum = %d\\n", sum);\n    return 0;\n}`,
        cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    int result = 6 * 7;\n    cout << "Hello from CodeMorph C++ Sandbox!" << endl;\n    cout << "Answer = " << result << endl;\n    return 0;\n}`,
        java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from CodeMorph Java Sandbox!");\n        System.out.println("Status: Compiled & Running");\n    }\n}`
    };

    function updateFilename() {
        const lang = ideLang.value;
        const ext = fileExtensions[lang] || 'txt';
        ideFilename.textContent = lang === 'java' ? 'Main.java' : `main.${ext}`;
    }

    function updateGutterAndStats() {
        const lines = ideCode.value.split('\n').length;
        let html = '';
        for (let i = 1; i <= lines; i++) {
            html += `<div>${i}</div>`;
        }
        ideGutter.innerHTML = html;

        const text = ideCode.value;
        const lineCount = text ? lines : 0;
        ideStats.textContent = `Lines: ${lineCount} • Characters: ${text.length}`;
    }

    function appendConsole(text, cls = '') {
        const div = document.createElement('div');
        div.className = `console-line ${cls}`.trim();
        div.textContent = text;
        ideConsole.appendChild(div);
        ideConsole.scrollTop = ideConsole.scrollHeight;
    }

    function checkCommonSyntaxErrors(code, lang) {
        const lines = code.split('\n');
        const pairs = { '(': ')', '[': ']', '{': '}' };
        const closing = new Set([')', ']', '}']);
        const stack = [];

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            let inQuote = null;
            for (let j = 0; j < line.length; j++) {
                const ch = line[j];
                if (inQuote) {
                    if (ch === inQuote && line[j - 1] !== '\\') inQuote = null;
                    continue;
                }
                if (ch === '"' || ch === "'" || (lang === 'javascript' && ch === '`')) {
                    inQuote = ch;
                    continue;
                }
                if (lang === 'python' && ch === '#') break;
                if (lang !== 'python' && ch === '/' && line[j + 1] === '/') break;
                if (pairs[ch]) stack.push({ ch, line: i + 1 });
                else if (closing.has(ch)) {
                    const top = stack.pop();
                    if (!top || pairs[top.ch] !== ch) {
                        return { line: i + 1, text: line.trim(), msg: `SyntaxError: unexpected '${ch}'` };
                    }
                }
            }
            if (inQuote) {
                return { line: i + 1, text: line.trim(), msg: `SyntaxError: unterminated string literal` };
            }
        }

        if (stack.length > 0) {
            const unclosed = stack[stack.length - 1];
            return { line: unclosed.line, text: lines[unclosed.line - 1].trim(), msg: `SyntaxError: '${unclosed.ch}' was never closed` };
        }

        for (let i = 0; i < lines.length; i++) {
            const trimmed = lines[i].trim();
            if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) continue;

            if (/\/\s*0(?:\.0+)?(?:\D|$)/.test(trimmed) && !trimmed.includes('://')) {
                return { line: i + 1, text: trimmed, msg: 'ZeroDivisionError: division by zero' };
            }

            if (lang === 'python') {
                if (/^(def|if|elif|else|for|while|class)\b/.test(trimmed) && !trimmed.endsWith(':')) {
                    return { line: i + 1, text: trimmed, msg: "SyntaxError: expected ':'" };
                }
            }

            if (lang === 'c' || lang === 'cpp' || lang === 'java') {
                const skipSemi = /^(#|public\s+class|class\b|if\b|else\b|for\b|while\b|switch\b|using\b.*?;|.*[{};]$)/.test(trimmed);
                if (!skipSemi && !trimmed.endsWith(';') && !trimmed.endsWith(') {')) {
                    return { line: i + 1, text: trimmed, msg: "error: expected ';' at end of statement" };
                }
            }
        }

        if ((lang === 'c' || lang === 'cpp') && !/\bint\s+main\s*\(/.test(code)) {
            return { line: 1, text: lines[0].trim(), msg: "linker error: undefined reference to 'main'" };
        }
        if (lang === 'java' && !/public\s+static\s+void\s+main\s*\(/.test(code)) {
            return { line: 1, text: lines[0].trim(), msg: 'Error: Main method not found in class Main' };
        }
        return null;
    }

    function evalSimpleExpr(raw, vars) {
        let expr = raw.trim();
        if (expr.startsWith('f"') || expr.startsWith("f'")) {
            const inner = expr.slice(2, -1);
            return inner.replace(/\{([^}]+)\}/g, (_, k) => vars[k.trim()] ?? `{${k}}`);
        }
        if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
            return expr.slice(1, -1).replace(/\\n/g, '');
        }
        if (Object.prototype.hasOwnProperty.call(vars, expr)) return String(vars[expr]);
        if (/^[0-9+\-*/%().\s]+$/.test(expr)) {
            try { return String(Function(`"use strict"; return (${expr});`)()); } catch (_) { }
        }
        return expr;
    }

    function collectDemoVars(code) {
        const vars = {};
        code.split('\n').forEach(line => {
            const m = line.trim().match(/^(?:int|double|float|long|String|var|let|const)?\s*([A-Za-z_]\w*)\s*=\s*([^;]+);?$/);
            if (!m) return;
            vars[m[1]] = evalSimpleExpr(m[2], vars);
        });
        return vars;
    }

    function extractSimulatedOutput(code, lang) {
        const vars = collectDemoVars(code);
        const outputs = [];
        const lines = code.split('\n');

        for (const rawLine of lines) {
            const line = rawLine.trim();
            if (!line || line.startsWith('#') || line.startsWith('//')) continue;

            if (lang === 'python') {
                const pm = line.match(/^print\((.*)\)$/);
                if (pm) {
                    const args = pm[1].match(/f?"[^"]*"|f?'[^']*'|\[[^\]]*\]|[^,]+/g) || [];
                    outputs.push(args.map(a => evalSimpleExpr(a, vars)).join(' '));
                }
            } else if (lang === 'c') {
                const cm = line.match(/^printf\((.*)\);?$/);
                if (cm) {
                    const parts = cm[1].match(/"[^"]*"|[^,]+/g) || [];
                    let fmt = parts[0] ? parts[0].slice(1, -1).replace(/\\n/g, '') : '';
                    let argIdx = 1;
                    fmt = fmt.replace(/%[dfs]/g, () => evalSimpleExpr(parts[argIdx++] || '', vars));
                    if (fmt) outputs.push(fmt);
                }
            } else if (lang === 'cpp') {
                const cpm = line.match(/^cout\s*<<\s*(.*?);?$/);
                if (cpm) {
                    const chunks = cpm[1].split('<<').map(s => s.trim()).filter(s => s && s !== 'endl' && s !== '"\\n"');
                    outputs.push(chunks.map(c => evalSimpleExpr(c, vars)).join(''));
                }
            } else if (lang === 'java') {
                const jm = line.match(/^System\.out\.println?\((.*)\);?$/);
                if (jm) {
                    const parts = jm[1].split('+').map(s => evalSimpleExpr(s, vars));
                    outputs.push(parts.join(''));
                }
            }
        }
        return outputs;
    }

    let awaitingStdin = false;
    let stdinBuffer = [];
    let expectedStdinCount = 0;

    function countExpectedInputs(code, lang) {
        if (lang === 'python') return (code.match(/\binput\s*\(/g) || []).length;
        if (lang === 'c') return (code.match(/\b(?:scanf|gets|fgets\s*\([^)]*stdin|getchar)\b/g) || []).length;
        if (lang === 'cpp') return (code.match(/\b(?:cin\s*>>|getline\s*\(\s*cin)\b/g) || []).length;
        if (lang === 'java') return (code.match(/\.(?:nextLine|nextInt|nextDouble|nextFloat|nextLong|next)\s*\(/g) || []).length;
        if (lang === 'javascript') return (code.match(/\b(?:prompt|readline)\s*\(/g) || []).length;
        return 0;
    }

    function setInteractiveStdinMode(active, count = 1) {
        awaitingStdin = active;
        expectedStdinCount = count;
        if (!active) stdinBuffer = [];
        if (terminalPromptPrefix) {
            terminalPromptPrefix.textContent = active ? 'stdin >' : 'codemorph@ide:~$';
        }
        if (terminalCmdInput) {
            terminalCmdInput.placeholder = active
                ? 'Enter input value & press Enter (.run to execute, .cancel to abort)...'
                : 'Type command (run, help, ls, clear) or input value...';
        }
    }

    async function runCodeDemo(forceSkipStdinPrompt = false) {
        if (runCodeBtn.disabled) return;
        const code = ideCode.value;
        const lang = ideLang.value;
        const fname = ideFilename.textContent;
        if (!code.trim()) {
            showToast('Editor is empty. Write code or click "Load Sample".', 'warning');
            return;
        }

        const stdinValue = ideStdin ? ideStdin.value : '';
        if (!forceSkipStdinPrompt && !stdinValue.trim()) {
            const needed = countExpectedInputs(code, lang);
            if (needed > 0) {
                setInteractiveStdinMode(true, needed);
                appendConsole(`Program expects ${needed} input value(s). Type each value below and press Enter (or ".run" to execute):`, 'console-accent');
                if (terminalCmdInput) terminalCmdInput.focus();
                showToast('Enter program input values in terminal or stdin box.', 'info');
                return;
            }
        }
        setInteractiveStdinMode(false, 0);

        const cmdMap = {
            python: `python3 ${fname}`,
            javascript: `node ${fname}`,
            c: `gcc ${fname} -o main && ./main`,
            cpp: `g++ ${fname} -o main && ./main`,
            java: `javac ${fname} && java Main`
        };

        appendConsole(`$ ${cmdMap[lang] || lang}`, 'console-accent');
        const t0 = performance.now();

        if (lang === 'javascript') {
            const logs = [];
            const stdinLines = stdinValue ? stdinValue.replace(/\r\n/g, '\n').split('\n') : [];
            let linePtr = 0;
            const fakeConsole = {
                log: (...args) => logs.push({ cls: '', text: args.map(String).join(' ') }),
                warn: (...args) => logs.push({ cls: 'console-accent', text: args.map(String).join(' ') }),
                error: (...args) => logs.push({ cls: 'console-error', text: args.map(String).join(' ') })
            };
            const fakePrompt = (msg = '') => {
                if (msg) logs.push({ cls: 'console-muted', text: String(msg) });
                return linePtr < stdinLines.length ? stdinLines[linePtr++] : '';
            };
            try {
                const fn = new Function('console', 'prompt', 'readline', code);
                fn(fakeConsole, fakePrompt, () => fakePrompt(''));
                logs.forEach(item => appendConsole(item.text, item.cls));
                if (logs.length === 0) appendConsole('(no stdout output)', 'console-muted');
                const dt = Math.max(0.01, (performance.now() - t0) / 1000).toFixed(2);
                appendConsole(`Process finished with exit code 0 (${dt}s)`, 'console-success');
                ideStatus.textContent = 'Executed (Exit 0)';
                ideStatus.className = 'status-pill status-converted';
                consoleMeta.textContent = `Last run: ${new Date().toLocaleTimeString()} • ${dt}s`;
                showToast('JavaScript executed in terminal!', 'success');
            } catch (err) {
                appendConsole(`${fname}: ${err.name}: ${err.message}`, 'console-error');
                appendConsole('Process finished with exit code 1', 'console-error');
                ideStatus.textContent = 'Error (Exit 1)';
                ideStatus.className = 'status-pill status-error';
                consoleMeta.textContent = `Failed at ${new Date().toLocaleTimeString()}`;
                showToast(`${err.name}: ${err.message}`, 'error');
            }
            return;
        }

        const api = window.CodeMorphAPI;
        if (api && api.isBackendAvailable()) {
            runCodeBtn.disabled = true;
            ideStatus.textContent = 'Running...';
            ideStatus.className = 'status-pill status-converting';
            const res = await api.request('/api/ide/run', {
                method: 'POST',
                body: JSON.stringify({ language: lang, code, stdin: stdinValue })
            });
            runCodeBtn.disabled = false;

            if (!res.offline && res.ok && res.data) {
                const { stdout, stderr, exitCode, executionTime, status } = res.data;
                if (stdout) {
                    stdout.split('\n').forEach(line => appendConsole(line));
                }
                if (stderr) {
                    stderr.split('\n').forEach(line => appendConsole(line, 'console-error'));
                }
                if (!stdout && !stderr) {
                    appendConsole('(no stdout output)', 'console-muted');
                }
                const isOk = Number(exitCode) === 0 && status !== 'Error';
                appendConsole(`Process finished with exit code ${exitCode} (${executionTime || '0.05s'})`, isOk ? 'console-success' : 'console-error');
                ideStatus.textContent = isOk ? `Executed (Exit ${exitCode})` : `Error (Exit ${exitCode})`;
                ideStatus.className = isOk ? 'status-pill status-converted' : 'status-pill status-error';
                consoleMeta.textContent = `Last run: ${new Date().toLocaleTimeString()} • ${executionTime || '0.05s'}`;
                showToast(isOk ? `${lang.toUpperCase()} executed in cloud sandbox!` : 'Program exited with errors.', isOk ? 'success' : 'error');
                return;
            }
            if (!res.offline && !res.ok && res.status === 400) {
                appendConsole(res.data?.error || 'Validation error.', 'console-error');
                ideStatus.textContent = 'Validation Error';
                ideStatus.className = 'status-pill status-error';
                showToast(res.data?.error || 'Validation error.', 'error');
                return;
            }
        }

        const syntaxErr = checkCommonSyntaxErrors(code, lang);
        if (syntaxErr) {
            if (lang === 'python') {
                appendConsole(`  File "${fname}", line ${syntaxErr.line}`, 'console-error');
                appendConsole(`    ${syntaxErr.text}`, 'console-error');
                appendConsole(syntaxErr.msg, 'console-error');
            } else {
                appendConsole(`${fname}:${syntaxErr.line}: ${syntaxErr.msg}`, 'console-error');
                appendConsole(`    ${syntaxErr.text}`, 'console-error');
            }
            appendConsole('Process finished with exit code 1', 'console-error');
            ideStatus.textContent = 'Error (Exit 1)';
            ideStatus.className = 'status-pill status-error';
            consoleMeta.textContent = `Error on line ${syntaxErr.line}`;
            showToast(syntaxErr.msg, 'error');
            return;
        }

        const outputs = extractSimulatedOutput(code, lang);
        if (outputs.length > 0) {
            outputs.forEach(line => appendConsole(line));
        } else {
            appendConsole('(Program valid — add a print statement to see stdout)', 'console-muted');
        }
        appendConsole('Process finished with exit code 0 (0.02s)', 'console-success');
        ideStatus.textContent = 'Executed (Exit 0)';
        ideStatus.className = 'status-pill status-converted';
        consoleMeta.textContent = `Last run: ${new Date().toLocaleTimeString()} • 0.02s`;
        showToast('Execution completed in terminal!', 'success');
    }

    function loadSampleCode() {
        const lang = ideLang.value;
        ideCode.value = samplePrograms[lang] || samplePrograms.python;
        updateFilename();
        updateGutterAndStats();
        ideStatus.textContent = 'Sample Loaded';
        ideStatus.className = 'status-pill status-input';
        showToast(`Loaded ${lang.toUpperCase()} sample into IDE!`, 'success');
    }

    function convertFromIde() {
        const code = ideCode.value.trim();
        if (!code) {
            showToast('Write or load sample code first before converting.', 'warning');
            return;
        }
        sessionStorage.setItem('codemorph_converter_transfer', JSON.stringify({
            code: ideCode.value,
            lang: ideLang.value
        }));
        window.location.href = 'index.html';
    }

    // Interactive Shell Input
    const cmdHistory = [];
    let historyIndex = -1;

    function handleTerminalCommand(raw) {
        if (awaitingStdin) {
            const val = raw.replace(/\r?\n$/, '');
            if (val.trim().toLowerCase() === '.cancel') {
                appendConsole('Input cancelled.', 'console-muted');
                setInteractiveStdinMode(false, 0);
                return;
            }
            if (val.trim().toLowerCase() === '.run' || val.trim().toLowerCase() === '.done') {
                if (ideStdin) ideStdin.value = stdinBuffer.join('\n');
                runCodeDemo(true);
                return;
            }
            appendConsole(`< ${val}`, 'console-muted');
            stdinBuffer.push(val);
            if (ideStdin) ideStdin.value = stdinBuffer.join('\n');
            if (stdinBuffer.length >= expectedStdinCount) {
                runCodeDemo(true);
            } else {
                appendConsole(`Value ${stdinBuffer.length}/${expectedStdinCount} saved. Enter next value (or ".run"):`, 'console-muted');
            }
            return;
        }

        const cmd = raw.trim();
        if (!cmd) return;
        cmdHistory.push(cmd);
        historyIndex = cmdHistory.length;
        appendConsole(`codemorph@ide:~$ ${cmd}`, 'console-accent');

        const lower = cmd.toLowerCase();
        if (lower === 'run') {
            runCodeDemo();
        } else if (lower.startsWith('stdin ')) {
            const inlineVal = cmd.slice(6);
            if (ideStdin) ideStdin.value = ideStdin.value ? `${ideStdin.value}\n${inlineVal}` : inlineVal;
            appendConsole(`Added to stdin: ${inlineVal}`, 'console-muted');
        } else if (lower === 'clear' || lower === 'cls') {
            ideConsole.innerHTML = '<div class="console-line console-muted">// Terminal cleared.</div>';
        } else if (lower === 'help') {
            appendConsole('Commands: run, stdin <value>, clear, ls, whoami, convert, python --version, node --version, gcc --version, java -version', 'console-muted');
        } else if (lower === 'ls') {
            appendConsole('main.py   main.js   main.c   main.cpp   Main.java');
        } else if (lower === 'whoami') {
            appendConsole(savedUser ? `${savedUser.name} (${savedUser.email})` : 'Ashutosh Uttekar (ashutosh110405@gmail.com)');
        } else if (lower === 'convert') {
            convertFromIde();
        } else if (lower === 'python --version' || lower === 'python3 --version') {
            appendConsole('Python 3.11.4 (CodeMorph Sandbox)');
        } else if (lower === 'node --version') {
            appendConsole('v20.11.0 (Browser JS Engine)');
        } else if (lower === 'gcc --version') {
            appendConsole('gcc (CodeMorph Sandbox) 13.2.0');
        } else if (lower === 'g++ --version') {
            appendConsole('g++ (CodeMorph Sandbox) 13.2.0');
        } else if (lower === 'java -version' || lower === 'java --version') {
            appendConsole('openjdk version "17.0.9" (CodeMorph Sandbox)');
        } else {
            appendConsole(`bash: ${cmd.split(/\s+/)[0]}: command not found (type "help")`, 'console-error');
        }
    }

    if (terminalCmdInput) {
        terminalCmdInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                handleTerminalCommand(terminalCmdInput.value);
                terminalCmdInput.value = '';
            } else if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                e.preventDefault();
                historyIndex = Math.max(0, historyIndex - 1);
                terminalCmdInput.value = cmdHistory[historyIndex];
            } else if (e.key === 'ArrowDown' && cmdHistory.length > 0) {
                e.preventDefault();
                historyIndex = Math.min(cmdHistory.length, historyIndex + 1);
                terminalCmdInput.value = cmdHistory[historyIndex] || '';
            }
        });
    }

    ideCode.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = ideCode.selectionStart;
            const end = ideCode.selectionEnd;
            ideCode.value = ideCode.value.slice(0, start) + '    ' + ideCode.value.slice(end);
            ideCode.selectionStart = ideCode.selectionEnd = start + 4;
            updateGutterAndStats();
        }
    });

    ideCode.addEventListener('input', updateGutterAndStats);
    ideCode.addEventListener('scroll', () => {
        ideGutter.scrollTop = ideCode.scrollTop;
    });

    ideLang.addEventListener('change', () => {
        updateFilename();
        showToast(`IDE language: ${ideLang.value.toUpperCase()}`, 'info');
    });

    runCodeBtn.addEventListener('click', () => runCodeDemo(false));
    if (ideSampleBtn) ideSampleBtn.addEventListener('click', loadSampleCode);
    if (ideConvertBtn) ideConvertBtn.addEventListener('click', convertFromIde);

    ideCopyBtn.addEventListener('click', () => {
        if (!ideCode.value.trim()) {
            showToast('Nothing to copy!', 'warning');
            return;
        }
        if (window.CodeMorphUI && window.CodeMorphUI.copyToClipboard) {
            window.CodeMorphUI.copyToClipboard(ideCode.value, 'IDE code copied to clipboard!');
        }
    });

    ideDownloadBtn.addEventListener('click', () => {
        if (!ideCode.value.trim()) {
            showToast('No code to download!', 'warning');
            return;
        }
        const blob = new Blob([ideCode.value], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = ideFilename.textContent;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast(`Downloaded ${ideFilename.textContent}!`, 'success');
    });

    ideClearBtn.addEventListener('click', async () => {
        if (ideCode.value.trim()) {
            const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
                ? await window.CodeMorphUI.confirmAction({
                    title: 'Clear IDE Editor',
                    message: 'Clear all code from the Virtual IDE editor?',
                    confirmText: 'Clear Editor'
                })
                : true;
            if (!ok) return;
        }
        ideCode.value = '';
        updateGutterAndStats();
        ideStatus.textContent = 'IDE Ready';
        ideStatus.className = 'status-pill status-ready';
        showToast('IDE editor cleared.', 'info');
    });

    clearConsoleBtn.addEventListener('click', async () => {
        const ok = window.CodeMorphUI && window.CodeMorphUI.confirmAction
            ? await window.CodeMorphUI.confirmAction({
                title: 'Clear Console Output',
                message: 'Clear all execution logs from the console?',
                confirmText: 'Clear Console'
            })
            : true;
        if (!ok) return;
        ideConsole.innerHTML = '<div class="console-line console-muted">// Terminal cleared.</div>';
    });

    const transferred = JSON.parse(sessionStorage.getItem('codemorph_ide_transfer') || 'null');
    if (transferred && transferred.code) {
        if (transferred.lang && fileExtensions[transferred.lang]) {
            ideLang.value = transferred.lang;
        }
        ideCode.value = transferred.code;
        sessionStorage.removeItem('codemorph_ide_transfer');
    } else {
        ideCode.value = samplePrograms[ideLang.value];
    }

    updateFilename();
    updateGutterAndStats();
});
