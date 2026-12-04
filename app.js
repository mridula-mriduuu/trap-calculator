(() => {
  const expressionEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  const modal = document.getElementById('prankModal');
  const toast = document.getElementById('toast');
  let expression = '';
  let evaluated = false;
  let toastTimer;

  const pretty = s => s.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
  function render() {
    expressionEl.textContent = expression ? pretty(expression) : 'Ready when you are';
    resultEl.textContent = expression || '0';
  }
  function safeCalculate(input) {
    if (!input || !/^[0-9+\-*/%.()\s]+$/.test(input)) throw new Error('Invalid');
    const tokens = input.match(/(?:\d+\.?\d*|\.\d+|[()+\-*/%])/g) || [];
    if (tokens.join('') !== input.replace(/\s/g, '')) throw new Error('Invalid');
    let i = 0;
    function parseExpression() {
      let value = parseTerm();
      while (tokens[i] === '+' || tokens[i] === '-') {
        const op = tokens[i++], rhs = parseTerm();
        value = op === '+' ? value + rhs : value - rhs;
      }
      return value;
    }
    function parseTerm() {
      let value = parseUnary();
      while (['*','/','%'].includes(tokens[i])) {
        const op = tokens[i++], rhs = parseUnary();
        if ((op === '/' || op === '%') && rhs === 0) throw new Error('Divide by zero');
        value = op === '*' ? value * rhs : op === '/' ? value / rhs : value % rhs;
      }
      return value;
    }
    function parseUnary() {
      if (tokens[i] === '+') { i++; return parseUnary(); }
      if (tokens[i] === '-') { i++; return -parseUnary(); }
      if (tokens[i] === '(') {
        i++; const value = parseExpression();
        if (tokens[i++] !== ')') throw new Error('Bracket');
        return value;
      }
      const token = tokens[i++];
      if (!token || !/^(\d+\.?\d*|\.\d+)$/.test(token)) throw new Error('Number');
      return Number(token);
    }
    const value = parseExpression();
    if (i !== tokens.length || !Number.isFinite(value)) throw new Error('Invalid');
    return Number(value.toPrecision(12)).toString();
  }
  function showToast(message) {
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
  }
  function showPrank() {
    modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false');
  }
  function hidePrank() {
    modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true');
  }
  function press(key) {
    if (key === 'AC') { expression = ''; evaluated = false; render(); return; }
    if (key === 'DEL') { expression = expression.slice(0, -1); evaluated = false; render(); return; }
    if (key === '=') {
      try {
        const answer = safeCalculate(expression);
        expressionEl.textContent = pretty(expression) + ' =';
        resultEl.textContent = answer;
        expression = answer; evaluated = true;
      } catch { resultEl.textContent = 'Error'; expression = ''; evaluated = false; }
      return;
    }
    if (key === '±') {
      if (expression) expression = expression.startsWith('-') ? expression.slice(1) : '-' + expression;
      render(); return;
    }
    if (evaluated && /[0-9.]/.test(key)) expression = '';
    evaluated = false;
    if (key === '.' && /(?:^|[+\-*/%(])\d*\.\d*$/.test(expression)) return;
    if ('+-*/%'.includes(key) && !expression && key !== '-') return;
    expression += key; render();
  }
  document.getElementById('keypad').addEventListener('click', e => {
    const button = e.target.closest('button[data-key]');
    if (button) press(button.dataset.key);
  });
  document.addEventListener('keydown', e => {
    if (/^[0-9.]$/.test(e.key) || '+-*/%'.includes(e.key)) press(e.key);
    else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); press('='); }
    else if (e.key === 'Backspace') press('DEL');
    else if (e.key === 'Escape') showPrank();
  });

  // Browser Back prank. A page cannot block the browser's Home button,
  // closing the tab, or force the user to remain on the site.
  function armBackTrap() {
    history.pushState({ trap: true }, '', location.href);
  }
  armBackTrap();
  window.addEventListener('popstate', () => {
    showPrank();
    armBackTrap();
  });
  window.addEventListener('pageshow', () => {
    if (history.state?.trap !== true) armBackTrap();
  });

  document.getElementById('closeModal').addEventListener('click', hidePrank);
  document.getElementById('stayBtn').addEventListener('click', hidePrank);
  document.getElementById('subscribeBtn').addEventListener('click', () => {
    hidePrank(); showToast('😂 Your wallet is safe. No payment was taken!');
  });
  document.getElementById('secretExit').addEventListener('click', () => {
    hidePrank(); showToast('🤫 Secret exit unlocked. You can close this tab.');
  });
  modal.addEventListener('click', e => { if (e.target === modal) hidePrank(); });
  render();
})();
