// ============================================================
//  VOZ: oír (síntesis) y entender (reconocimiento), en INGLÉS BRITÁNICO (en-GB)
//
//  - Oír:      speechSynthesis con una voz en-GB (en el Mac: Serena/Kate/Daniel; en Edge: Sonia/Libby).
//  - Entender: SpeechRecognition en en-GB. En Safari lo hace Apple (funciona en China);
//              en Chrome lo haría Google (en China, no).
// ============================================================

const Voz = (() => {
  // ---------- OÍR ----------
  // OJO: el navegador carga las voces poco a poco (Edge las baja de internet). Si al pintar
  // la página aún no ha llegado ninguna de España, se coge otra de momento y se cambia en
  // cuanto llega; por eso el letrero de la voz (.nombre-voz) se repinta en cada cambio.
  let voz = null;
  const deEspana = v => /^en[-_]GB/i.test(v.lang);   // (el nombre viene del castellano: aquí = «británica»)
  function elegirVoz() {
    const vs = speechSynthesis.getVoices();
    const es = vs.filter(deEspana);
    voz = es.find(v => /Serena|Kate|Martha|Stephanie/i.test(v.name))   // Mac / iPhone (voces de mujer)
       // 19-dic: «tarda un rato hasta que dice la palabra»: antes las INSTALADAS (suenan al momento)
       || es.find(v => v.localService)                       // Windows: Hazel, George, Susan…
       || es.find(v => /Sonia|Libby|Maisie/i.test(v.name))   // Edge (voces naturales británicas, de internet)
       || es.find(v => /Daniel/i.test(v.name))               // Mac: la británica de serie
       || es.find(v => /Natural|Online|Premium|Enhanced/i.test(v.name))
       || es[0]
       || vs.find(v => /^en/i.test(v.lang))                  // americana u otra: mejor que nada, pero se avisa
       || null;
    document.querySelectorAll('.nombre-voz').forEach(e => (e.innerHTML = letrero()));
  }
  if ('speechSynthesis' in window) {
    elegirVoz();
    speechSynthesis.addEventListener('voiceschanged', elegirVoz);
  }

  // 'Microsoft Elvira Online (Natural) - Spanish (Spain)' → 'Elvira'
  const nombreCorto = v => v.name.replace(/^Microsoft\s+/i, '').replace(/\s+(Online|Desktop)\b.*$/i, '').replace(/\s+-\s+.*$/, '');
  const letrero = () => !voz ? '—'
    : deEspana(voz) ? `${nombreCorto(voz)} · acento británico`
    : `${nombreCorto(voz)} · <b class="n-mal">no es acento británico</b>`;

  // OJO (8-dic): Edge y Chrome a veces se TRAGAN lo que se pide justo después de cancel()
  // (pasaba al dar a «Continuar» mientras aún sonaba la frase anterior: el ejercicio nuevo salía mudo).
  // Por eso: cortar, esperar un respiro y hablar; y guardar la frase en «ultima», porque si
  // nadie la guarda el navegador puede tirarla a la basura a medias.
  // (8-dic, 2ª) Y la voz de INTERNET de Edge (Elvira Online) a veces se queda MUDA o se come el
  // principio de lo muy corto («ba», «be»): si en 1,5 s no ha empezado a sonar, se repite con una
  // voz instalada en el ordenador (Helena, Laura, Pablo…), que no falla nunca.
  // «turno»: solo vale lo último que se pidió (tocar dos opciones seguidas no las encadena).
  let ultima = null, turno = 0;
  const vozLocal = () => speechSynthesis.getVoices().find(v => deEspana(v) && v.localService) || null;
  function decir(texto, lento = false) {
    return new Promise(resolve => {
      if (!('speechSynthesis' in window)) return resolve();
      const mio = ++turno;
      const habia = speechSynthesis.speaking || speechSynthesis.pending;
      if (habia) speechSynthesis.cancel();
      const hablar = (v, reintento) => {
        if (mio !== turno) return resolve();
        const u = new SpeechSynthesisUtterance(texto);
        u.lang = 'en-GB';
        if (v) u.voice = v;
        u.rate = lento ? 0.6 : 0.92;
        let empezo = false;
        // 19-dic: si llega tarde y ya se pidió otra cosa o se cambió de pantalla, se corta
        u.onstart = () => { empezo = true; if (mio !== turno) speechSynthesis.cancel(); };
        u.onend = u.onerror = () => resolve();
        ultima = u;
        speechSynthesis.resume();
        speechSynthesis.speak(u);
        if (!reintento) setTimeout(() => {
          if (empezo || mio !== turno) return;
          speechSynthesis.cancel();
          setTimeout(() => hablar(vozLocal() || v, true), 120);
        }, 1500);
      };
      // si sonaba algo, un respiro tras cancel() (si no, Edge se traga lo nuevo); si no, ya
      setTimeout(() => hablar(voz, false), habia ? 150 : 0);
    });
  }
  // al cambiar de pantalla: lo que estuviera sonando o a punto de sonar, fuera
  function callar() {
    turno++;
    if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  }
  const nombreVoz = () => (voz ? voz.name : null);

  // ---------- ESCUCHARTE ----------
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  const puedeEntender = () => !!Reco;

  // Arranca el reconocedor. Devuelve { parar(), promesa }; la promesa da { alternativas, error }
  function escuchar({ maxMs = 7000 } = {}) {
    let rec = null, tope = null, terminado = false, resolver;
    const alternativas = [];
    const promesa = new Promise(r => (resolver = r));
    const fin = error => {
      if (terminado) return;
      terminado = true;
      clearTimeout(tope);
      resolver({ alternativas, error });
    };
    const parar = () => {
      if (rec) { try { rec.stop(); } catch (_) {} setTimeout(() => fin(), 1500); }
      else fin();
    };
    if (!Reco) { fin('sin-reconocedor'); return { parar, promesa }; }
    rec = new Reco();
    rec.lang = 'en-GB';
    rec.interimResults = false;
    rec.maxAlternatives = 5;
    rec.onresult = e => {
      const r = e.results[0];
      for (let i = 0; i < r.length; i++) alternativas.push(r[i].transcript);
    };
    rec.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') fin(e.error); };
    rec.onend = () => fin();
    try { rec.start(); } catch (e) { fin('reconocedor'); }
    tope = setTimeout(parar, maxMs);
    return { parar, promesa };
  }

  return { decir, callar, nombreVoz, letrero, puedeEntender, escuchar };
})();
