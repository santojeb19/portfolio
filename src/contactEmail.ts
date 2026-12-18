import emailjs from '@emailjs/browser';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '').trim();
const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '').trim();
const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '').trim();

function showError(inputEl: HTMLInputElement | HTMLTextAreaElement, errorEl: HTMLElement | null, message: string) {
  inputEl.setAttribute('aria-invalid', 'true');
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.add('is-visible');
  }
}

function clearError(inputEl: HTMLInputElement | HTMLTextAreaElement, errorEl: HTMLElement | null) {
  inputEl.removeAttribute('aria-invalid');
  if (errorEl) {
    errorEl.textContent = '';
    errorEl.classList.remove('is-visible');
  }
}

function initContactForm() {
  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  if (!contactForm) {
    return;
  }

  const nameInput = document.getElementById('contact-name') as HTMLInputElement | null;
  const emailInput = document.getElementById('contact-email') as HTMLInputElement | null;
  const messageInput = document.getElementById('contact-message') as HTMLTextAreaElement | null;
  const titleInput = document.getElementById('contact-title') as HTMLInputElement | null;
  const timeInput = document.getElementById('contact-time') as HTMLInputElement | null;

  const nameError = document.getElementById('error-name');
  const emailError = document.getElementById('error-email');
  const messageError = document.getElementById('error-message');
  const submitErrorBox = document.getElementById('form-submit-error');

  const submitBtn = document.getElementById('contact-submit-btn') as HTMLButtonElement | null;
  const submitLabel = document.getElementById('contact-submit-label');
  const confirmationBox = document.getElementById('form-confirmation');
  const confirmationHeading = document.getElementById('confirmation-heading');
  const confirmationSummary = document.getElementById('confirmation-summary');
  const resetFormBtn = document.getElementById('reset-contact-form') as HTMLButtonElement | null;

  if (!nameInput || !emailInput || !messageInput) {
    return;
  }

  let isSubmitting = false;

  const showSubmitError = (message: string) => {
    if (!submitErrorBox) {
      return;
    }
    submitErrorBox.textContent = message;
    submitErrorBox.classList.add('is-visible');
  };

  const clearSubmitError = () => {
    if (!submitErrorBox) {
      return;
    }
    submitErrorBox.textContent = '';
    submitErrorBox.classList.remove('is-visible');
  };

  const setSubmittingState = (loading: boolean) => {
    isSubmitting = loading;
    if (submitBtn) {
      submitBtn.disabled = loading;
      submitBtn.classList.toggle('is-loading', loading);
    }
    if (submitLabel) {
      submitLabel.textContent = loading ? 'Sending...' : 'Send Message';
    }
  };

  const hasValidConfig = () =>
    Boolean(serviceId && templateId && publicKey) &&
    !serviceId.startsWith('YOUR_') &&
    !templateId.startsWith('YOUR_') &&
    !publicKey.startsWith('YOUR_');

  nameInput.addEventListener('input', () => {
    clearSubmitError();
    if (nameInput.value.trim().length > 0) {
      clearError(nameInput, nameError);
    }
  });

  emailInput.addEventListener('input', () => {
    clearSubmitError();
    if (EMAIL_REGEX.test(emailInput.value.trim())) {
      clearError(emailInput, emailError);
    }
  });

  messageInput.addEventListener('input', () => {
    clearSubmitError();
    if (messageInput.value.trim().length > 0) {
      clearError(messageInput, messageError);
    }
  });

  contactForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    clearSubmitError();
    let isValid = true;
    let firstInvalid: HTMLInputElement | HTMLTextAreaElement | null = null;

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    if (!nameVal) {
      showError(nameInput, nameError, 'Please enter your full name.');
      isValid = false;
      firstInvalid = firstInvalid ?? nameInput;
    } else {
      clearError(nameInput, nameError);
    }

    if (!emailVal) {
      showError(emailInput, emailError, 'Please enter your email address.');
      isValid = false;
      firstInvalid = firstInvalid ?? emailInput;
    } else if (!EMAIL_REGEX.test(emailVal)) {
      showError(emailInput, emailError, 'Please enter a valid email address.');
      isValid = false;
      firstInvalid = firstInvalid ?? emailInput;
    } else {
      clearError(emailInput, emailError);
    }

    if (!messageVal) {
      showError(messageInput, messageError, 'Please enter your message.');
      isValid = false;
      firstInvalid = firstInvalid ?? messageInput;
    } else {
      clearError(messageInput, messageError);
    }

    if (!isValid) {
      firstInvalid?.focus();
      return;
    }

    if (!hasValidConfig()) {
      showSubmitError(
        'Email service is not configured. Please check VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY in .env.'
      );
      return;
    }

    if (titleInput) {
      titleInput.value = `Portfolio Contact from ${nameVal}`;
    }
    if (timeInput) {
      timeInput.value = new Date().toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    }

    setSubmittingState(true);

    try {
      await emailjs.sendForm(serviceId, templateId, contactForm, {
        publicKey,
      });

      contactForm.reset();
      clearError(nameInput, nameError);
      clearError(emailInput, emailError);
      clearError(messageInput, messageError);
      clearSubmitError();

      contactForm.style.display = 'none';
      if (confirmationHeading) {
        confirmationHeading.textContent = 'Message Sent';
      }
      if (confirmationSummary) {
        confirmationSummary.textContent =
          'Message sent successfully! Thank you for contacting me. I will get back to you soon.';
      }
      confirmationBox?.classList.add('is-visible');
    } catch (error) {
      const detail =
        error && typeof error === 'object' && 'text' in error && typeof error.text === 'string'
          ? error.text
          : error instanceof Error
            ? error.message
            : '';

      showSubmitError(
        detail
          ? `Unable to send your message right now (${detail}). Please try again or email santojeb19@gmail.com directly.`
          : 'Unable to send your message right now. Please check your connection and try again, or email santojeb19@gmail.com directly.'
      );
    } finally {
      setSubmittingState(false);
    }
  });

  resetFormBtn?.addEventListener('click', () => {
    contactForm.reset();
    clearError(nameInput, nameError);
    clearError(emailInput, emailError);
    clearError(messageInput, messageError);
    clearSubmitError();
    confirmationBox?.classList.remove('is-visible');
    contactForm.style.display = 'block';
    nameInput.focus();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initContactForm);
} else {
  initContactForm();
}
