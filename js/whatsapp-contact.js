const contactForm = document.querySelector('.contato__formulario');
const siteData = window.SITE_DATA;

if (!siteData || !siteData.contact || !Array.isArray(siteData.treatments)) {
  throw new Error('Dados compartilhados do site não foram carregados.');
}

if (contactForm) {
  const treatmentNames = siteData.treatments.map(({ title }) => title);
  const requestedTreatment = new URLSearchParams(window.location.search).get(
    'tratamento'
  );
  const messageField = contactForm.elements.mensagem;

  messageField.value = siteData.contact.whatsappContactMessage;

  if (requestedTreatment && treatmentNames.includes(requestedTreatment)) {
    messageField.value = `Olá! Gostaria de agendar uma sessão de ${requestedTreatment}. Poderiam me informar os horários disponíveis?`;
  }

  const createContactMessage = () => {
    const formData = new FormData(contactForm);
    return [
      'Olá! Gostaria de falar com a equipe e solicitar um agendamento.',
      '',
      `Nome: ${formData.get('nome')}`,
      `E-mail: ${formData.get('email')}`,
      `Telefone: ${formData.get('telefone') || 'Não informado'}`,
      '',
      `Mensagem: ${formData.get('mensagem')}`,
    ].join('\n');
  };

  contactForm.addEventListener('submit', event => {
    event.preventDefault();

    const message = createContactMessage();
    const channel = event.submitter && event.submitter.value;

    if (channel === 'sms') {
      const smsSeparator = /iPad|iPhone|iPod/i.test(navigator.userAgent)
        ? '&'
        : '?';
      window.location.assign(
        `sms:+${
          siteData.contact.whatsappNumber
        }${smsSeparator}body=${encodeURIComponent(message)}`
      );
      return;
    }

    window.location.assign(
      `${siteData.contact.whatsappUrl}?text=${encodeURIComponent(message)}`
    );
  });
}
