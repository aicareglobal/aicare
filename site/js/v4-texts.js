/* V4: textos extras (só esta página). Mantém o i18n.js compartilhado intacto. */
(function(){
  var X = {
    pt:{ v4_sp_heroTitle:"Seu próximo<br><span>Apple.</span>",
         sp_heroSub:"Uma nova forma de escolher seu Produto seminovo.",
         v4_lineEyebrow:"05 / A LINHA COMPLETA", v4_lineTitle:"Escolha o seu<br><em>próximo Apple.</em>",
         qsSoon:"Em obras",
         reviewsSource:"Avaliação no Google", reviewsTitle:"5.0 ★ no Google, +330 avaliações", reviewsCount:"+330 avaliações",
         newsTitle:"Novidades da aiCare no seu e-mail", newsText:"Soluções, conteúdos e lançamentos para simplificar a operação de TI da sua empresa.", newsLabel:"E-mail corporativo", newsPh:"voce@empresa.com", newsBtn:"Quero receber", newsSending:"Enviando...", newsError:"Não foi possível enviar agora. Tente de novo em instantes.", newsConsent:"Ao se inscrever, você concorda em receber e-mails da aiCare. Dá para sair da lista quando quiser.", newsDone:"Pronto! As novidades vão chegar em {email}.", newsClose:"Fechar",
         footInst:"Dados institucionais", footContact:"Canais de contato", footSocial:"Redes sociais", footCopy:"© 2026 aiCare – Negócios & Tecnologia Comercial Ltda. Todos os direitos reservados.", footPrivacy:"Política de privacidade", footTerms:"Termos de uso", ckTextHtml:"Usamos cookies do Google Analytics para entender como o site é usado e melhorá-lo. Saiba mais na nossa <a href=\"politica-de-privacidade.html\">política de privacidade</a>.", ckAccept:"Aceitar", ckDecline:"Recusar", footCookies:"Cookies", navSolutions:"Soluções corporativas", newsConsentHtml:"Ao se inscrever, você concorda em receber e-mails da aiCare e com a nossa <a href=\"politica-de-privacidade.html\">política de privacidade</a>. Dá para sair da lista quando quiser.", formPrivacyHtml:"Ao enviar, você concorda com a nossa <a href=\"politica-de-privacidade.html\">política de privacidade</a>." },
    en:{ v4_sp_heroTitle:"Your next<br><span>Apple.</span>",
         sp_heroSub:"A new way to choose your pre-owned product.",
         v4_lineEyebrow:"05 / THE COMPLETE LINEUP", v4_lineTitle:"Choose your<br><em>next Apple.</em>",
         qsSoon:"Under construction",
         reviewsSource:"Google review", reviewsTitle:"5.0 ★ on Google, 330+ reviews", reviewsCount:"330+ reviews",
         newsTitle:"aiCare news in your email", newsText:"Solutions, content and launches to simplify your company's IT operation.", newsLabel:"Work email", newsPh:"you@company.com", newsBtn:"Sign me up", newsSending:"Sending...", newsError:"We couldn't send it right now. Please try again shortly.", newsConsent:"By signing up, you agree to receive emails from aiCare. You can leave the list anytime.", newsDone:"Done! News will arrive at {email}.", newsClose:"Close",
         footInst:"Company information", footContact:"Contact", footSocial:"Social media", footCopy:"© 2026 aiCare – Negócios & Tecnologia Comercial Ltda. All rights reserved.", footPrivacy:"Privacy policy", footTerms:"Terms of use", ckTextHtml:"We use Google Analytics cookies to understand how the site is used and improve it. Learn more in our <a href=\"politica-de-privacidade.html\">privacy policy</a> (in Portuguese).", ckAccept:"Accept", ckDecline:"Decline", footCookies:"Cookies", navSolutions:"Corporate solutions", newsConsentHtml:"By signing up, you agree to receive emails from aiCare and to our <a href=\"politica-de-privacidade.html\">privacy policy</a> (in Portuguese). You can leave the list anytime.", formPrivacyHtml:"By sending, you agree to our <a href=\"politica-de-privacidade.html\">privacy policy</a> (in Portuguese)." },
    es:{ v4_sp_heroTitle:"Tu próximo<br><span>Apple.</span>",
         sp_heroSub:"Una nueva forma de elegir tu producto seminuevo.",
         v4_lineEyebrow:"05 / LA LÍNEA COMPLETA", v4_lineTitle:"Elige tu<br><em>próximo Apple.</em>",
         qsSoon:"En obras",
         reviewsSource:"Reseña en Google", reviewsTitle:"5.0 ★ en Google, +330 opiniones", reviewsCount:"+330 opiniones",
         newsTitle:"Novedades de aiCare en tu correo", newsText:"Soluciones, contenidos y lanzamientos para simplificar la operación de TI de tu empresa.", newsLabel:"Correo corporativo", newsPh:"tu@empresa.com", newsBtn:"Quiero recibir", newsSending:"Enviando...", newsError:"No fue posible enviar ahora. Inténtalo de nuevo en unos instantes.", newsConsent:"Al suscribirte, aceptas recibir correos de aiCare. Puedes salir de la lista cuando quieras.", newsDone:"¡Listo! Las novedades llegarán a {email}.", newsClose:"Cerrar",
         footInst:"Datos institucionales", footContact:"Canales de contacto", footSocial:"Redes sociales", footCopy:"© 2026 aiCare – Negócios & Tecnologia Comercial Ltda. Todos los derechos reservados.", footPrivacy:"Política de privacidad", footTerms:"Términos de uso", ckTextHtml:"Usamos cookies de Google Analytics para entender cómo se usa el sitio y mejorarlo. Más información en nuestra <a href=\"politica-de-privacidade.html\">política de privacidad</a> (en portugués).", ckAccept:"Aceptar", ckDecline:"Rechazar", footCookies:"Cookies", navSolutions:"Soluciones corporativas", newsConsentHtml:"Al suscribirte, aceptas recibir correos de aiCare y nuestra <a href=\"politica-de-privacidade.html\">política de privacidad</a> (en portugués). Puedes salir de la lista cuando quieras.", formPrivacyHtml:"Al enviar, aceptas nuestra <a href=\"politica-de-privacidade.html\">política de privacidad</a> (en portugués)." }
  };
  /* frase de abertura do topo do site */
  var HERO = {
    pt:"Conectamos empresas a soluções completas de tecnologia globalmente e oferecemos uma experiência Apple personalizada para você.",
    en:"We connect companies to complete technology solutions worldwide and offer a personalized Apple experience for you.",
    es:"Conectamos empresas con soluciones tecnológicas completas a nivel global y ofrecemos una experiencia Apple personalizada para ti."
  };
  if (!window.I18N) return;
  Object.keys(X).forEach(function(l){
    if (!window.I18N[l]) return;
    if (window.I18N[l].ui) Object.assign(window.I18N[l].ui, X[l]);
    if (window.I18N[l].hero) window.I18N[l].hero.subtitle = HERO[l];
  });
})();
