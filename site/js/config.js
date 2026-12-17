/* ============================================================
   aiCare — configuração do site
   Cole abaixo a URL do app da Web do Apps Script (termina em /exec).
   Ela liga à Planilha Google da aiCare:
     • o formulário "Cada operação é única" (aba Contatos);
     • o banner "Novidades da aiCare no seu e-mail" (aba Novidades).
   Enquanto estiver vazia, o formulário abre o WhatsApp como antes
   e o banner de novidades não aparece (para não perder e-mails).
   ============================================================ */
window.AICARE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbyAjxyVZO5B-t9eNxEb7R-f5GN30xLa30Fuz35gesAW1h4t4GIf_Li7GBFgTb-8cMNg5A/exec';

/* Tag do Google (Google Analytics da propriedade aicare.global, G-NJ59XCGXJ3).
   Só carrega depois que a pessoa aceita os cookies (js/cookies.js). */
window.AICARE_GTM_ID = 'GTM-PM58LK27';
