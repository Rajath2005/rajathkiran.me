/**
 * Chat panel: Ask about Rajath
 * Upgraded: quick-prompt chips, animated typing indicator, chip hide on first message
 */

export function initAIChat() {
  const chatBtn = document.getElementById('ai-chat-btn');
  const chatPanel = document.getElementById('ai-chat-panel');
  const closeBtn = document.getElementById('ai-chat-close');
  const chatForm = document.getElementById('ai-chat-form');
  const chatInput = document.getElementById('ai-chat-input');
  const chatMessages = document.getElementById('ai-chat-messages');

  if (!chatBtn || !chatPanel || !closeBtn || !chatForm || !chatInput || !chatMessages) {
    console.warn('AI Chat: one or more elements not found, skipping init.');
    return;
  }

  chatMessages.setAttribute('aria-live', 'polite');
  chatInput.setAttribute('aria-label', 'Your question');
  chatBtn.setAttribute('aria-controls', 'ai-chat-panel');

  function setOpen(open, returnFocus) {
    chatPanel.classList.toggle('active', open);
    chatBtn.classList.toggle('active', open);
    chatBtn.setAttribute('aria-expanded', String(open));
    if (open) chatInput.focus();
    else if (returnFocus) chatBtn.focus();
  }

  // Opened by the click that loaded this module
  setOpen(true);

  chatBtn.addEventListener('click', () => setOpen(!chatPanel.classList.contains('active')));
  closeBtn.addEventListener('click', () => setOpen(false, true));

  // Escape closes; Tab stays inside the panel while it is open
  chatPanel.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); setOpen(false, true); return; }
    if (e.key !== 'Tab') return;
    const f = [...chatPanel.querySelectorAll('button:not([disabled]), input, a[href]')].filter((el) => el.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // Quick-prompt chips — fill input and submit
  chatMessages.addEventListener('click', (e) => {
    const chip = e.target.closest('.ai-chip');
    if (!chip) return;

    const prompt = chip.getAttribute('data-prompt');
    if (!prompt) return;

    chatInput.value = prompt;
    chatForm.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
  });

  // Main form submission
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = chatInput.value.trim();
    if (!question) return;

    // Hide quick-prompt chips after first use
    const quickPrompts = chatMessages.querySelector('.ai-quick-prompts');
    if (quickPrompts) quickPrompts.remove();

    appendMessage(question, 'user');
    chatInput.value = '';
    chatInput.disabled = true;

    const typingIndicator = showTyping();

    try {
      const response = await fetch('/.netlify/functions/ask-rajath', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();
      typingIndicator.remove();
      chatInput.disabled = false;
      chatInput.focus();

      if (!response.ok) {
        const errorMessage = data.message || data.error || "I'm having trouble connecting right now.";
        appendMessage(`Sorry, ${errorMessage} Please try again later!`, 'bot');
        return;
      }

      if (data.error) {
        appendMessage("I'm sorry, I'm having a little trouble right now. Please try again later!", 'bot');
      } else {
        appendMessage(data.answer, 'bot');
      }
    } catch (error) {
      console.error('AI Chat Error:', error);
      typingIndicator.remove();
      chatInput.disabled = false;
      appendMessage(
        "Sorry, I'm having trouble connecting right now. Please check your connection or try again later!",
        'bot'
      );
    }
  });

  function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `ai-message ${sender}`;
    
    // Parse basic markdown if it's a bot message
    if (sender === 'bot') {
      // Escape first, then re-add the few markdown features we allow. Links must be http(s).
      const safe = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
      let parsedText = safe
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" style="color: var(--neon-blue); text-decoration: underline;">$1</a>')
        .replace(/\r?\n/g, '<br>');
      messageDiv.innerHTML = parsedText;
    } else {
      messageDiv.textContent = text;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
  }

  function showTyping() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'ai-typing';
    typingDiv.innerHTML = '<span></span><span></span><span></span>';
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTo({ top: chatMessages.scrollHeight, behavior: 'smooth' });
    return typingDiv;
  }
}
