/*
 * Har’s Wellness: appointment request form.
 * Validates in the browser with the same rules as the server, sends JSON to /api/enquiry and shows
 * success ONLY when the server confirms delivery (ok === true with a reference). Anything else keeps
 * the visitor's details on screen and offers retry, phone and WhatsApp.
 * Field values are never sent to analytics.
 */
(function () {
  'use strict';

  /*__ENQUIRY_RULES__*/

  var root = document.querySelector('[data-enquiry-root]');
  if (!root || !window.fetch || !window.JSON) return;
  var form = root.querySelector('[data-enquiry-form]');
  if (!form) return;
  form.noValidate = true;

  var summary = root.querySelector('[data-error-summary]');
  var list = summary.querySelector('[data-error-list]');
  var status = form.querySelector('[data-form-status]');
  var submit = form.querySelector('[data-submit]');
  var submitLabel = submit.querySelector('[data-submit-label]');
  var field = function (name) { return form.elements.namedItem(name); };
  var started = field('started');
  var idem = field('idem');
  var note = field('note');
  var phone = field('phone');
  var count = form.querySelector('[data-note-count]');
  var track = function (name, detail) { try { if (window.hwTrack) window.hwTrack(name, detail); } catch (e) { /* ignore */ } };

  // Service pages link to /contact?topic=<key>#enquiry: preselect that topic (known keys only).
  try {
    var wanted = new URLSearchParams(location.search).get('topic');
    var topicSelect = field('topic');
    if (wanted && topicSelect && !topicSelect.value && Object.prototype.hasOwnProperty.call(TOPIC_LABELS, wanted)) topicSelect.value = wanted;
  } catch (e) { /* older browsers: leave the topic empty */ }

  var sending = false;
  var begun = false;
  var attempted = false;

  function newKey() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    var a = new Uint8Array(16);
    (window.crypto || window.msCrypto).getRandomValues(a);
    return Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  started.value = String(Date.now());
  idem.value = newKey();

  form.addEventListener('input', function (e) {
    // Not "form_start": that name belongs to GA4's automatic form tracking and would be double-counted.
    if (!begun) { begun = true; track('enquiry_start'); }
    if (attempted && e.target && e.target.name) refreshField(e.target.name);
  });
  form.addEventListener('change', function (e) {
    if (attempted && e.target && e.target.name) refreshField(e.target.name);
  });

  function updateCount() {
    var n = note.value.length;
    count.textContent = n ? n + ' of ' + LIMITS.note + ' characters' : '';
  }
  note.addEventListener('input', updateCount);

  phone.addEventListener('blur', function () {
    var n = normalisePhone(phone.value);
    if (n) phone.value = n.slice(0, 5) + ' ' + n.slice(5);
  });

  function values() {
    var cb = form.querySelector('input[name="callback"]:checked');
    return {
      name: field('name').value,
      phone: phone.value,
      topic: field('topic').value,
      callback: cb ? cb.value : 'any',
      note: note.value,
      consent: field('consent').checked,
    };
  }

  function inputFor(name) {
    if (name === 'callback') return form.querySelector('input[name="callback"]');
    return field(name);
  }

  function setFieldError(name, message) {
    var slot = form.querySelector('[data-error-for="' + name + '"]');
    var input = inputFor(name);
    var wrap = form.querySelector('[data-field="' + name + '"]');
    if (slot) {
      slot.textContent = '';
      if (message) {
        var prefix = document.createElement('span');
        prefix.className = 'visually-hidden';
        prefix.textContent = 'Error: ';
        slot.appendChild(prefix);
        slot.appendChild(document.createTextNode(message));
      }
    }
    if (input && name !== 'callback') {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
    if (wrap) wrap.classList.toggle('has-error', Boolean(message));
  }

  function clearErrors() {
    while (list.firstChild) list.removeChild(list.firstChild);
    summary.hidden = true;
    FIELD_ORDER.forEach(function (name) { setFieldError(name, ''); });
  }

  function showErrors(errors) {
    clearErrors();
    FIELD_ORDER.forEach(function (name) {
      if (!errors[name]) return;
      setFieldError(name, errors[name]);
      var input = inputFor(name);
      var li = document.createElement('li');
      var link = document.createElement('a');
      link.href = '#' + (input ? input.id : 'enquiry-form');
      link.textContent = errors[name];
      link.addEventListener('click', function (e) {
        e.preventDefault();
        if (input) {
          input.focus();
          input.scrollIntoView({ block: 'center' });
        }
      });
      li.appendChild(link);
      list.appendChild(li);
    });
    summary.hidden = false;
    summary.focus();
  }

  /* After a failed attempt, clear each message as soon as that field is fixed. */
  function refreshField(name) {
    var result = validateEnquiry(values());
    var key = name === 'hw_extra' ? null : name;
    if (key && FIELD_ORDER.indexOf(key) !== -1) setFieldError(key, result.errors[key] || '');
    if (result.ok) summary.hidden = true;
  }

  function clearStatus() {
    while (status.firstChild) status.removeChild(status.firstChild);
  }

  function say(text) {
    clearStatus();
    var p = document.createElement('p');
    p.className = 'visually-hidden';
    p.textContent = text;
    status.appendChild(p);
  }

  function setBusy(busy) {
    sending = busy;
    submit.setAttribute('aria-disabled', busy ? 'true' : 'false');
    submit.classList.toggle('is-busy', busy);
    submitLabel.textContent = busy ? 'Sending…' : 'Send request';
  }

  var FAILURE = {
    offline: ['You seem to be offline.', 'Check your internet connection, then try again.'],
    timeout: ['We could not confirm that your request was sent.', 'The connection took too long. You can try again, or call the clinic to be sure.'],
    network: ['Your request was not sent.', 'There was a problem with the connection.'],
    rate_limited: ['Your request was not sent.', 'Several requests came from this connection in a short time. Please wait a few minutes before trying again.'],
    too_fast: ['Your request was not sent.', 'Please check your details and press “Send request” again.'],
    failed: ['Your request was not sent.', 'Something went wrong on our side.'],
  };

  function showFailure(kind) {
    var text = FAILURE[kind] || FAILURE.failed;
    var tpl = document.getElementById('enquiry-failure-template');
    clearStatus();
    if (!tpl) {
      say(text[0] + ' ' + text[1]);
      return;
    }
    var node = tpl.content.cloneNode(true);
    node.querySelector('[data-failure-title]').textContent = text[0];
    node.querySelector('[data-failure-message]').textContent = text[1];
    status.appendChild(node);
    var box = status.querySelector('[data-failure]');
    if (box) box.focus();
  }

  function showSuccess(ref, repeat) {
    var tpl = document.getElementById('enquiry-success-template');
    if (!tpl) {
      say('Request received. Your appointment is not yet confirmed. Reference ' + ref + '.');
      form.reset();
      return;
    }
    var node = tpl.content.cloneNode(true);
    node.querySelector('[data-ref]').textContent = ref;
    var repeatNote = node.querySelector('[data-repeat-note]');
    if (repeat && repeatNote) repeatNote.hidden = false;
    while (root.firstChild) root.removeChild(root.firstChild);
    root.appendChild(node);
    var heading = root.querySelector('[data-success-heading]');
    if (heading) heading.focus();
  }

  function handleError(httpStatus, data) {
    var code = (data && data.code) || 'http_' + httpStatus;
    if (httpStatus === 422 && data && data.errors) {
      clearStatus();
      showErrors(data.errors);
      track('form_error', { reason: 'server_validation' });
      return;
    }
    if (httpStatus === 429 || code === 'rate_limited') showFailure('rate_limited');
    else if (code === 'too_fast') showFailure('too_fast');
    else if (code === 'delivery_uncertain') showFailure('timeout');
    else showFailure('failed');
    track('form_error', { reason: code });
  }

  function send(v) {
    if (navigator.onLine === false) {
      showFailure('offline');
      track('form_error', { reason: 'offline' });
      return;
    }
    setBusy(true);
    say('Sending your request…');

    var payload = {
      name: v.name,
      phone: v.phone,
      topic: v.topic,
      callback: v.callback,
      note: v.note,
      consent: v.consent ? 'yes' : '',
      hw_extra: field('hw_extra').value,
      started: started.value,
      idem: idem.value,
      page: field('page').value,
      source: (function () { try { return sessionStorage.getItem('hw_ref') || ''; } catch (e) { return ''; } })(),
    };
    var turnstile = form.querySelector('[name="cf-turnstile-response"]');
    if (turnstile) payload['cf-turnstile-response'] = turnstile.value;

    var controller = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);

    fetch(form.getAttribute('action'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      credentials: 'same-origin',
      signal: controller ? controller.signal : undefined,
    })
      .then(function (res) {
        return res.json()
          .catch(function () { return null; })
          .then(function (data) { return { status: res.status, data: data }; });
      })
      .then(function (r) {
        clearTimeout(timer);
        setBusy(false);
        if (r.status === 200 && r.data && r.data.ok === true && typeof r.data.ref === 'string' && r.data.ref) {
          if (r.data.repeat !== true) track('enquiry_accepted');
          showSuccess(r.data.ref, r.data.repeat === true);
          return;
        }
        handleError(r.status, r.data);
      })
      .catch(function (err) {
        clearTimeout(timer);
        setBusy(false);
        var reason = err && err.name === 'AbortError' ? 'timeout' : (navigator.onLine === false ? 'offline' : 'network');
        showFailure(reason);
        track('form_error', { reason: reason });
      });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    attempted = true;
    clearStatus();
    var v = values();
    var result = validateEnquiry(v);
    if (!result.ok) {
      showErrors(result.errors);
      track('form_error', { reason: 'validation' });
      return;
    }
    clearErrors();
    send(v);
  });
})();
