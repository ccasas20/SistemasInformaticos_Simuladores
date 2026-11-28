/* =====================================================================
   scorm_bridge.js · Puente SCORM 1.2 para simuladores con contrato SIM v1
   ---------------------------------------------------------------------
   Se inserta en cada simulador (en el hueco <!-- SIM:HOST_SLOT -->) así:
     <script src="scorm_bridge.js" data-weight="33.33" data-sco="sco01"></script>
   - data-weight: puntuación (cmi.core.score.raw) que se envía al completar.
   Define window.SIM_HOST = { ready, state, save(), progress(), complete() }.
   Si no encuentra la API SCORM (archivo abierto fuera de Moodle), no hace
   nada y el simulador sigue usando localStorage.
   ===================================================================== */
(function () {
  'use strict';
  var me = document.currentScript;
  var WEIGHT = parseFloat((me && me.dataset.weight) || '100');
  var SCO = (me && me.dataset.sco) || 'sco';
  var LIMIT_WARN = 4096;

  function findAPI(win) {
    var n = 0;
    while (win && n < 30) {
      try { if (win.API) return win.API; } catch (e) { return null; }
      if (win.parent === win) break;
      win = win.parent; n++;
    }
    return null;
  }
  var api = findAPI(window);
  if (!api && window.opener) { try { api = findAPI(window.opener); } catch (e) {} }
  if (!api) { console.info('[SIM-SCORM] Sin API SCORM: modo independiente.'); return; }

  var log = function () { var a = ['[SIM-SCORM]']; for (var i = 0; i < arguments.length; i++) a.push(arguments[i]); console.info.apply(console, a); };
  var get = function (k) { try { return api.LMSGetValue(k); } catch (e) { return ''; } };
  var set = function (k, v) {
    var r; try { r = api.LMSSetValue(k, String(v)); } catch (e) { r = 'false'; }
    var ok = r === true || r === 'true';
    if (!ok) { var c = ''; try { c = api.LMSGetLastError(); } catch (e) {} log('LMSSetValue falló', k, 'error', c, 'longitud', String(v).length); }
    return ok;
  };
  var commit = function () { try { api.LMSCommit(''); } catch (e) {} };

  try { api.LMSInitialize(''); } catch (e) {}
  var t0 = Date.now();
  var status = get('cmi.core.lesson_status');
  var mode = get('cmi.core.lesson_mode');
  var completed = status === 'completed' || status === 'passed';
  if (mode !== 'review' && mode !== 'browse' && !completed) {
    set('cmi.core.lesson_status', 'incomplete');
    set('cmi.core.score.min', '0');
    set('cmi.core.score.max', '100');
    commit();
  }

  /* ---- compresión del estado (deflate + base64) ---- */
  function b64(buf) { var s = '', b = new Uint8Array(buf); for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(t) { var s = atob(t), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  var canZip = typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
  function pack(str) {
    if (!canZip) return Promise.resolve('j:' + str);
    var stream = new Blob([str]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Response(stream).arrayBuffer().then(function (buf) { return 'z:' + b64(buf); });
  }
  function unpack(s) {
    if (!s) return Promise.resolve(null);
    if (s.indexOf('j:') === 0) return Promise.resolve(s.slice(2));
    if (s.indexOf('z:') === 0 && canZip) {
      var stream = new Blob([unb64(s.slice(2))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(stream).text();
    }
    return Promise.resolve(null);
  }

  var host = { scorm: true, sco: SCO, state: null };
  host.ready = unpack(get('cmi.suspend_data')).then(function (st) { host.state = st; log('estado recuperado:', st ? st.length + ' caracteres' : 'vacío'); })
    .catch(function (e) { log('no se pudo leer suspend_data', e); });

  var pending = null, timer = null, last = '';
  function flush() {
    if (pending == null) return Promise.resolve();
    var j = pending; pending = null;
    return pack(j).then(function (p) {
      if (p === last) return;
      if (p.length > LIMIT_WARN) log('aviso: suspend_data ocupa', p.length, 'caracteres (límite estricto SCORM 1.2: 4096).');
      if (set('cmi.suspend_data', p)) last = p;
      commit();
    });
  }
  host.save = function (json) { pending = json; clearTimeout(timer); timer = setTimeout(flush, 1200); };

  host.progress = function (d) {
    var cur = d.blocks.filter(function (b) { return !b.done; })[0];
    set('cmi.core.lesson_location', cur ? 'bloque_' + cur.id : 'fin');
  };

  host.complete = function (d) {
    if (completed || mode === 'review' || mode === 'browse') return;
    completed = true;
    var n = 0; try { n = parseInt(get('cmi.interactions._count'), 10) || 0; } catch (e) {}
    var now = new Date(), hh = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2) + ':' + ('0' + now.getSeconds()).slice(-2);
    d.blocks.forEach(function (b, i) {
      var k = 'cmi.interactions.' + (n + i) + '.';
      set(k + 'id', 'bloque_' + b.id);
      set(k + 'type', 'performance');
      set(k + 'student_response', (b.name + ': ' + b.step + '/' + b.total + ' pasos').slice(0, 255));
      set(k + 'result', 'correct');
      set(k + 'time', hh);
    });
    set('cmi.core.score.raw', WEIGHT.toFixed(2));
    set('cmi.core.lesson_status', 'completed');
    clearTimeout(timer);
    flush().then(commit);
    log('SCO completado. Puntuación enviada:', WEIGHT.toFixed(2));
  };

  function sessionTime() {
    var s = Math.max(0, Math.round((Date.now() - t0) / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    return ('000' + h).slice(-4) + ':' + ('0' + m).slice(-2) + ':' + ('0' + x).slice(-2);
  }
  var finished = false;
  function finish() {
    if (finished) return; finished = true;
    if (pending != null) { var j = pending; pending = null; set('cmi.suspend_data', 'j:' + j); }
    set('cmi.core.session_time', sessionTime());
    set('cmi.core.exit', completed ? '' : 'suspend');
    commit();
    try { api.LMSFinish(''); } catch (e) {}
  }
  window.addEventListener('pagehide', finish);
  window.addEventListener('beforeunload', finish);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { clearTimeout(timer); flush(); } });

  window.SIM_HOST = host;
})();
