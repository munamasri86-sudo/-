/* ==========================================================
   الصوت: Text-to-Speech و Speech Recognition من المتصفح
   (في الروبوت: نفس الواجهة لكن عبر الميكروفون والسماعة المدمجة)
   ========================================================== */
const Voice = (() => {
  const synth = window.speechSynthesis || null;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let voices = [];
  let speakerOn = true;
  let rec = null;

  function loadVoices() { if (synth) voices = synth.getVoices(); }
  loadVoices();
  if (synth && 'onvoiceschanged' in synth) synth.onvoiceschanged = loadVoices;

  function pickVoice(lang) {
    const base = lang.slice(0, 2);
    return voices.find(v => v.lang === lang) || voices.find(v => v.lang && v.lang.startsWith(base)) || null;
  }

  /* ينطق النص ويرجع Promise عند الانتهاء (أو بعد مدة تقديرية إن لم يتوفر صوت) */
  function speak(text, lang = 'en-US') {
    const est = Math.min(5200, 700 + text.length * 38);
    if (!synth || !speakerOn) return new Promise(r => setTimeout(r, Math.min(1600, 500 + text.length * 12)));
    if (lang.startsWith('ar') && !pickVoice('ar-SA')) return new Promise(r => setTimeout(r, Math.min(2200, 600 + text.length * 15)));
    return new Promise(resolve => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang; u.rate = lang.startsWith('en') ? 0.95 : 1; u.pitch = 1.08;
      const v = pickVoice(lang); if (v) u.voice = v;
      let done = false; const finish = () => { if (!done) { done = true; resolve(); } };
      u.onend = finish; u.onerror = finish;
      setTimeout(finish, est + 4000);
      synth.speak(u);
    });
  }
  function stop() { if (synth) synth.cancel(); }

  /* الاستماع: يرجع النص الذي قاله الطالب */
  function listen(lang = 'en-US') {
    return new Promise((resolve, reject) => {
      if (!SR) return reject(new Error('unsupported'));
      try { rec && rec.abort(); } catch (e) {}
      rec = new SR();
      rec.lang = lang; rec.interimResults = false; rec.maxAlternatives = 1;
      rec.onresult = e => resolve(e.results[0][0].transcript);
      rec.onerror = e => reject(new Error(e.error || 'error'));
      rec.onend = () => resolve('');
      rec.start();
    });
  }
  function cancelListen() { try { rec && rec.abort(); } catch (e) {} }

  return {
    speak, stop, listen, cancelListen,
    canListen: !!SR, canSpeak: !!synth,
    setSpeaker(on) { speakerOn = on; if (!on) stop(); },
    get speakerOn() { return speakerOn; }
  };
})();
