(function prefillChosenPlan() {
  var select = document.getElementById('req-reason');
  if (!select) return;
  var plans = {
    standard: 'Private Media Free (Standard)',
    donor: 'Private Media Donor ($10)',
    'super-donor': 'Private Media Super Donor ($15)',
    'mega-donor': 'Private Media Mega Donor ($20)'
  };
  var requested = new URLSearchParams(window.location.search).get('plan');
  if (!requested || !Object.prototype.hasOwnProperty.call(plans, requested)) return;
  select.value = plans[requested];
  if (select.value !== plans[requested]) return;
  var group = select.closest('.form-group');
  if (!group || group.querySelector('.plan-prefill-note')) return;
  var note = document.createElement('p');
  note.className = 'plan-prefill-note';
  note.textContent = 'We selected this plan from the Services & Plans page. You can change it here if needed.';
  note.setAttribute('role', 'status');
  group.appendChild(note);
})();

(function () {
  'use strict';

  document.querySelectorAll('form[data-ajax-form]').forEach(function (form) {
    var button = form.querySelector('button[type="submit"]');
    var success = document.getElementById('formSuccess');
    var progress = document.getElementById('formProgress');
    var progressTitle = progress && progress.querySelector('.form-progress-title');
    var progressMessage = progress && progress.querySelector('.form-progress-message');
    var originalLabel = button ? button.textContent : '';
    var requestActive = false;
    var slowTimer = null;

    function showError(message) {
      var error = form.querySelector('.form-submit-error');
      if (!error) {
        error = document.createElement('p');
        error.className = 'form-submit-error';
        error.setAttribute('role', 'alert');
        error.setAttribute('aria-live', 'assertive');
        form.appendChild(error);
      }
      error.textContent = message;
      error.hidden = false;
    }

    function friendlyError(result, response, networkError) {
      if (networkError) {
        if (networkError.name === 'AbortError') {
          return 'We have not received confirmation yet. The request may still have reached us — please check your email or contact admin@nebulaservices.live before submitting again.';
        }
        return 'Network error. Please check your connection and try again, or email admin@nebulaservices.live.';
      }

      var msg = (result && (result.message || result.error)) || '';
      var lower = String(msg).toLowerCase();

      if (response && response.status === 429 || lower.indexOf('rate limit') !== -1) {
        return 'Too many submissions in a short time (rate limit). Please wait a few minutes and try again, or email admin@nebulaservices.live.';
      }
      if (lower.indexOf('activation') !== -1 || lower.indexOf('activate') !== -1 || lower.indexOf('actived') !== -1) {
        return 'The form email still needs activation. Check the inbox for admin@nebulaservices.live for a FormSubmit activation link, click it, then try again.';
      }
      if (lower.indexOf('web server') !== -1 || lower.indexOf('html files') !== -1) {
        return 'Form service rejected the request. Please try again or email admin@nebulaservices.live.';
      }
      if (msg) {
        return msg + ' If this keeps happening, email admin@nebulaservices.live.';
      }
      if (response && !response.ok) {
        return 'Form service returned an error (HTTP ' + response.status + '). Please try again in a few minutes or email admin@nebulaservices.live.';
      }
      return 'We could not confirm your submission. Please try again or email admin@nebulaservices.live.';
    }

    function setProgress(active) {
      if (progress) progress.hidden = !active;
      if (active) {
        if (progress) progress.classList.remove('is-complete');
        var spinner = progress && progress.querySelector('.form-progress-spinner');
        var bar = progress && progress.querySelector('.form-progress-bar');
        var track = progress && progress.querySelector('.form-progress-track');
        if (spinner) spinner.hidden = false;
        if (bar) { bar.style.animation = ''; bar.style.transform = ''; bar.style.width = ''; }
        if (track) { track.setAttribute('aria-label', 'Submission in progress'); track.removeAttribute('aria-valuenow'); }
        if (progressTitle) progressTitle.textContent = 'Submitting…';
        if (progressMessage) progressMessage.textContent = 'Please keep this page open. We will confirm as soon as the form service accepts your submission.';
        slowTimer = window.setTimeout(function () {
          if (progressMessage) progressMessage.textContent = 'This is taking a little longer than usual. Please continue waiting; occasional delays can happen.';
        }, 12000);
      }
    }

    form.addEventListener('submit', async function (event) {
      if (event.defaultPrevented || requestActive) return;
      if (!form.checkValidity() || form.querySelector('.is-invalid')) return;

      event.preventDefault();
      requestActive = true;
      setProgress(true);
      if (button) {
        button.disabled = true;
        button.setAttribute('aria-busy', 'true');
        button.textContent = 'Submitting…';
      }
      if (success) {
        success.classList.remove('show');
        success.textContent = '';
      }
      var oldError = form.querySelector('.form-submit-error');
      if (oldError) oldError.remove();

      var controller = new AbortController();
      var timeout = window.setTimeout(function () { controller.abort(); }, 60000);
      try {
        var payload = Object.fromEntries(new FormData(form).entries());
        // Always disable captcha
        payload._captcha = 'false';

        var response = await fetch('https://formsubmit.co/ajax/admin@nebulaservices.live', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload),
          signal: controller.signal
        });

        var result = {};
        try {
          result = await response.json();
        } catch (e) {
          result = {};
        }

        // FormSubmit returns success as boolean true or string "true"
        var accepted = result.success === true || result.success === 'true';

        if (!response.ok || !accepted) {
          throw { isFormError: true, result: result, response: response };
        }

        form.reset();
        if (progressTitle) progressTitle.textContent = 'Submitted successfully';
        if (progressMessage) progressMessage.textContent = 'Your form has been received. You can safely leave this page.';
        if (progress) {
          progress.classList.add('is-complete');
          var spinner = progress.querySelector('.form-progress-spinner');
          var bar = progress.querySelector('.form-progress-bar');
          if (spinner) spinner.hidden = true;
          if (bar) { bar.style.animation = 'none'; bar.style.transform = 'none'; bar.style.width = '100%'; }
          var track = progress.querySelector('.form-progress-track');
          if (track) { track.setAttribute('aria-label', 'Submission complete'); track.setAttribute('aria-valuenow', '100'); }
        }
        if (success) {
          success.textContent = form.id === 'accessForm'
            ? 'Your access request was submitted successfully. We will review it and contact you by email.'
            : 'Your support message was submitted successfully. We will get back to you as soon as possible.';
          success.classList.add('show');
          success.setAttribute('tabindex', '-1');
          success.focus();
        }
      } catch (error) {
        if (progress) progress.hidden = true;
        if (error && error.isFormError) {
          showError(friendlyError(error.result, error.response, null));
        } else {
          showError(friendlyError(null, null, error));
        }
      } finally {
        window.clearTimeout(timeout);
        if (slowTimer) window.clearTimeout(slowTimer);
        requestActive = false;
        if (button) {
          button.disabled = false;
          button.removeAttribute('aria-busy');
          button.textContent = originalLabel;
        }
      }
    });
  });
})();
