(() => {
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;

  const contactUrl = new URL('contact.html', document.currentScript.src).href;
  const contactPage = document.querySelector('[data-contact-page]');
  const dialog = document.createElement('dialog');
  dialog.className = 'contact-popup';
  dialog.setAttribute('aria-labelledby', 'contact-popup-title');
  dialog.setAttribute('data-lenis-prevent', '');
  dialog.innerHTML = `
  <button type="button" class="contact-popup-close" aria-label="Close contact form" autofocus>×</button>
  <div class="inquiry">
    <h1 id="contact-popup-title"><span>Let's get</span> <span><i>in touch.</i><b aria-hidden="true">✳</b></span></h1>
    <p class="inquiry-description">Have a project in mind or just want to say hello?<br>I'd love to hear from you.</p>
  <section class="contact-details">
    <h2>Find me here</h2>
    <address>
      <a href="mailto:phnga2405@gmail.com">phnga2405@gmail.com</a>
      <p>Ho Chi Minh City, Vietnam</p>
    </address>
    <div class="contact-social" role="group" aria-label="Social profiles">
      <a href="https://www.behance.net/phnga" target="_blank" rel="noopener noreferrer" aria-label="Behance">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M0 5h6.3c2.6 0 4.3 1 4.3 3.4 0 1.3-.6 2.2-1.7 2.7 1.6.5 2.4 1.7 2.4 3.5C11.3 17.6 9 19 6.6 19H0V5zm3.1 5.7h2.7c1.1 0 1.8-.5 1.8-1.6 0-1.2-.8-1.6-2-1.6H3.1v3.2zm0 5.8h2.9c1.3 0 2.1-.5 2.1-1.8s-.8-1.9-2.1-1.9H3.1v3.7zM15 6h6v1.6h-6zM24 14.6h-8c.1 1.7 1 2.6 2.6 2.6 1.1 0 1.9-.5 2.2-1.2h2.8c-.7 2.2-2.3 3.3-5.1 3.3-3.3 0-5.4-2.1-5.4-5.4 0-3.1 2.2-5.4 5.4-5.4 3.6 0 5.6 2.7 5.5 6.1zm-8-1.8h5c-.2-1.4-1-2.1-2.5-2.1-1.4 0-2.3.8-2.5 2.1z"/>
        </svg>
      </a>
      <a href="https://www.facebook.com/phnga24/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
          <path d="M14 24V13h3.7l.6-4.3H14V6c0-1.2.4-2 2.2-2h2.3V.2C18.1.1 16.7 0 15.2 0c-3.3 0-5.5 2-5.5 5.7v3H6V13h3.7V24H14z"/>
        </svg>
      </a>
    </div>
  </section>
  <form class="input-login" aria-labelledby="message-title" action="mailto:phnga2405@gmail.com" method="post" enctype="text/plain">
    <h2 id="message-title">Drop me a line</h2>
    <div class="inquiry-fields">
      <div class="inquiry-row">
        <div class="input-data">
          <input id="contact-name" name="name" type="text" autocomplete="name" class="input-field" placeholder=" " required>
          <div class="underline"></div>
          <label for="contact-name" class="contenttext">Name</label>
        </div>
        <div class="input-data">
          <input id="contact-email" name="email" type="email" autocomplete="email" class="input-field" placeholder=" " required>
          <div class="underline"></div>
          <label for="contact-email" class="contenttext">Email</label>
        </div>
      </div>
      <label for="contact-message" class="contenttext">MESSAGE</label>
      <div class="mess">
        <textarea id="contact-message" name="message" class="textarea" required></textarea>
        <div class="border"></div>
      </div>
      <button type="submit" class="contact-popup-button contact-popup-send">Send</button>
    </div>
  </form>
  </div>`;
  document.body.append(dialog);

  const closeButton = dialog.querySelector('.contact-popup-close');
  const form = dialog.querySelector('form');
  let opener;
  let pointerOnBackdrop = false;

  function showContact(trigger) {
    if (dialog.open) return;
    const menuButton = document.querySelector('#hamburger');
    const closeMenu = document.body.classList.contains('nav-open');
    opener = closeMenu && menuButton && trigger.matches('.nav a') ? menuButton : trigger;
    if (closeMenu) {
      document.body.classList.remove('nav-open');
      menuButton?.setAttribute('aria-expanded', 'false');
    }
    dialog.showModal();
  }

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('pointerdown', event => {
    pointerOnBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', event => {
    if (pointerOnBackdrop && event.target === dialog) dialog.close();
    pointerOnBackdrop = false;
  });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));

  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get('name').trim();
    const subject = 'Portfolio inquiry - ' + name;
    const body = [
      'Name: ' + name,
      'Email: ' + data.get('email').trim(),
      '',
      data.get('message').trim()
    ].join('\n').replace(/\r?\n/g, '\r\n');
    window.location.href = form.action + '?subject=' + encodeURIComponent(subject)
      + '&body=' + encodeURIComponent(body);
  });

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const trigger = event.target.closest('a[href], [data-contact-open]');
    if (!trigger) return;
    const isContactLink = trigger.href === contactUrl && (!trigger.target || trigger.target === '_self');
    if (!isContactLink && !trigger.hasAttribute('data-contact-open')) return;
    event.preventDefault();
    showContact(trigger);
  }, true);

  if (contactPage) {
    const trigger = contactPage.querySelector('[data-contact-open]');
    trigger.hidden = false;
    showContact(trigger);
  }
})();
