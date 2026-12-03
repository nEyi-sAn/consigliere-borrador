/*
  Consigliere MRO — ventana "Pedir piloto" con formulario.
  Se abre SOLO cuando el visitante presiona un elemento con data-abrir-piloto.
  Envía a /enviar-piloto.php (PHP del hosting), que reenvía al correo de contacto.
*/
(function () {
  'use strict';

  var ENDPOINT = '/enviar-piloto.php';
  var DEMO = true;    // true solo en la vista previa (sin PHP): simula un envío correcto

  function iniciar() {
    var dlg = document.getElementById('pedir-piloto');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var form = dlg.querySelector('form');
    var estado = dlg.querySelector('.form-estado');
    var enviar = form.querySelector('button[type="submit"]');
    var origen = '';
    var ultimoFoco = null;

    function abrir(desde) {
      origen = desde || '';
      ultimoFoco = document.activeElement;
      dlg.classList.remove('enviado');
      estado.textContent = '';
      dlg.showModal();
      var primero = form.querySelector('input:not([type="hidden"]):not([tabindex="-1"])');
      if (primero) primero.focus();
    }
    function cerrar() {
      dlg.close();
    }
    dlg.addEventListener('close', function () {
      if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    });

    // Abrir desde cualquier botón o enlace marcado.
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest && ev.target.closest('[data-abrir-piloto]');
      if (!t) return;
      ev.preventDefault();
      abrir(t.getAttribute('data-cta') || 'sin-origen');
    });
    // Enlace directo: consiglieremro.cl/#pedir-piloto abre la ventana.
    if (location.hash === '#pedir-piloto') abrir('enlace-directo');

    // Cerrar: botón X, Esc (nativo del <dialog>) o clic fuera de la caja.
    dlg.querySelectorAll('[data-cerrar]').forEach(function (b) { b.addEventListener('click', cerrar); });
    dlg.addEventListener('click', function (ev) { if (ev.target === dlg) cerrar(); });

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      var datos = new FormData(form);
      datos.append('origen', origen);
      enviar.disabled = true;
      estado.textContent = 'Enviando…';

      (DEMO ? Promise.resolve({ ok: true }) : fetch(ENDPOINT, { method: 'POST', body: datos, headers: { 'Accept': 'application/json' } })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); }))
        .then(function (res) {
          if (!res || !res.ok) throw new Error((res && res.error) || 'error');
          dlg.classList.add('enviado');
          form.reset();
          if (window.gtag) window.gtag('event', 'solicitud_piloto', { origen: origen });
          if (window.fbq) window.fbq('track', 'Lead', { content_name: 'piloto-60-dias' });
          if (window.lintrk && window.CMRO_LINKEDIN_LEAD) window.lintrk('track', { conversion_id: window.CMRO_LINKEDIN_LEAD });
        })
        .catch(function () {
          estado.textContent = 'No pudimos enviar el formulario. Escríbenos por WhatsApp o a contacto@consiglieremro.cl.';
        })
        .then(function () { enviar.disabled = false; });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
