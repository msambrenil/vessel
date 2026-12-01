import type { SupportedLanguage } from "@/types/vessel";
import {
  LEGAL_COPYRIGHT_NOTICE,
  LEGAL_LAST_UPDATED,
  LEGAL_PRIVACY_EMAIL,
  LEGAL_VERSION,
} from "./legalConfig";

export interface LegalSection {
  id: string;
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: string;
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  versionLabel: string;
  summaryCallout: string;
  sections: LegalSection[];
}

const TERMS_ES: LegalDocument = {
  title: "Términos y condiciones",
  subtitle: `Versión ${LEGAL_VERSION} · Actualizado el ${LEGAL_LAST_UPDATED.es}`,
  versionLabel: "Beta · Software propietario",
  summaryCallout:
    "En corto: VESSEL es una plataforma y software propietario actualmente en etapa beta, con acceso gratuito básico y suscripciones pagas opcionales (Vessel Unlimited). Te otorgamos una licencia personal y revocable para usar la app, pero no cedemos derechos sobre su código ni su propiedad intelectual. Usás la app bajo tu propia responsabilidad: VESSEL no responde por lo que publiquen o hagan otras personas, ni por encuentros presenciales, ni brinda consejo médico.",
  sections: [
    {
      id: "que-es-vessel",
      heading: "1. Qué es VESSEL, propiedad intelectual y licencia de uso",
      paragraphs: [
        "VESSEL es una plataforma digital privada diseñada para la conexión consentida por cercanía geolocalizada, conversación privada, grupos temáticos, agenda personal y herramientas de cuidado mutuo para personas adultas.",
        `Todo el software, código fuente y objeto, arquitectura, diseño visual, interfaces, marcas, logotipos, audios, síntesis acústica y material editorial de VESSEL (${LEGAL_COPYRIGHT_NOTICE}) son propiedad exclusiva de su titular, protegidos por las leyes de derechos de autor, propiedad intelectual y tratados internacionales aplicables.`,
        "Mientras mantengas una cuenta válida y cumplas estos Términos, te otorgamos únicamente una licencia personal, limitada, no exclusiva, intransferible y revocable para acceder y utilizar la aplicación en tus dispositivos.",
        `Consultas comerciales, legales o de privacidad: ${LEGAL_PRIVACY_EMAIL}.`,
      ],
      bullets: [
        "Queda prohibido copiar, reproducir, redistribuir, revender, sublicenciar, modificar, descompilar, realizar ingeniería inversa o intentar extraer el código fuente de la aplicación.",
        "No está permitido usar bots, scrapers automatizados ni explotar comercialmente la plataforma o los datos de otros usuarios sin autorización escrita previa.",
      ],
    },
    {
      id: "etapa-beta",
      heading: "2. Etapa beta",
      paragraphs: [
        "VESSEL se encuentra en etapa beta (versión comercial en evolución). Esto significa que:",
      ],
      bullets: [
        "La app puede presentar errores, intermitencias, demoras o interrupciones temporales sin previo aviso.",
        "Las funciones, diseños o límites operativos de los planes pueden actualizarse, ajustarse o discontinuarse con aviso razonable.",
        "Aunque aplicamos medidas de resguardo y almacenamiento local/en la nube, en una beta pueden producirse pérdidas de mensajes, fotos, entradas de agenda o configuraciones. No guardes en VESSEL nada irreemplazable.",
        "Estos términos pueden actualizarse a medida que evoluciona el servicio; cuando haya cambios sustanciales te lo notificaremos en la app.",
      ],
    },
    {
      id: "edad-y-cuenta",
      heading: "3. Quién puede usar VESSEL (Solo +18)",
      paragraphs: [
        "El acceso a VESSEL está estrictamente reservado a personas mayores de 18 años (o la mayoría de edad legal en su país de residencia, si fuera superior). Al crear o utilizar una cuenta declarás bajo tu responsabilidad que cumplís este requisito.",
      ],
      bullets: [
        "Una cuenta por persona, con edad real. No necesitás usar tu nombre civil público: podés utilizar un alias o codename.",
        "No podés registrarte ni volver a ingresar si tu cuenta fue suspendida por incumplir estas reglas o si existiera una prohibición legal aplicable.",
        "Si detectamos o confirmamos que una cuenta pertenece a una persona menor de edad, la eliminaremos de inmediato junto con sus datos.",
      ],
    },
    {
      id: "convivencia",
      heading: "4. Reglas de convivencia y usos prohibidos",
      paragraphs: [
        "VESSEL exige consentimiento explícito y cero hostilidad. Al usar la app te comprometés a no realizar ninguna de las siguientes conductas:",
      ],
      bullets: [
        "Acoso, amenazas, hostigamiento, extorsión, doxxing o discursos de odio por identidad de género, orientación sexual, estado serológico, aspecto físico, origen o condición.",
        "Difusión íntima sin consentimiento (NCII): queda prohibido compartir, reenviar, capturar pantalla para distribuir o publicar fotos, videos, audios o mensajes privados de otra persona sin su autorización expresa.",
        "Contenido sexual o explotación de menores (CSAM/CSAE): tolerancia cero absoluta. Eliminamos la cuenta de inmediato y reportamos el material a las autoridades competentes.",
        "Suplantación de identidad, perfiles falsos, bots, spam, estafas, phishing o pedidos de dinero.",
        "Prostitución, trata, explotación sexual comercial o publicación/venta de drogas ilegales. Las conversaciones informativas sobre reducción de daños y consumo cuidado entre personas adultas sí están permitidas dentro de los espacios designados.",
        "Organizar encuentros en espacios públicos donde terceras personas puedan verse expuestas involuntariamente o infringiendo las leyes locales.",
        "Intentar vulnerar la seguridad, eludir límites o cuotas de cuenta, manipular cobros o interferir con la infraestructura de la app.",
      ],
    },
    {
      id: "contenido",
      heading: "5. Tu contenido y licencia operativa",
      paragraphs: [
        "Conservás la titularidad intelectual sobre tus fotos, audios, textos y mensajes. Al subirlos o enviarlos nos otorgás únicamente una licencia técnica limitada, no exclusiva y revocable para alojarlos, procesarlos y mostrarlos dentro de VESSEL exclusivamente a las personas o grupos que vos elijas.",
        "No vendemos tu contenido ni lo usamos para entrenar modelos publicitarios ni para perfilado comercial. Sos responsable de contar con los derechos y consentimientos necesarios sobre todo material que publiques.",
      ],
    },
    {
      id: "encuentros",
      heading: "6. Encuentros presenciales y seguridad personal",
      paragraphs: [
        "VESSEL facilita el contacto entre personas adultas, pero no verifica antecedentes penales, identidad civil ni veracidad de los datos declarados por cada usuario, y no tiene control alguno sobre lo que sucede fuera de la app.",
      ],
      bullets: [
        "Usá las herramientas de seguridad gradual (Puntos Claros / Pre-Flight, Pacto Táctico y Waypoint Seguro en 2 fases) antes de compartir una dirección exacta.",
        "En primeros encuentros priorizá un lugar público, avisá a una persona de confianza y confiá en tu criterio.",
        "Si alguien te hace sentir en riesgo, usá el bloqueo inmediato, reportá el perfil y comunicate con los servicios de emergencia locales.",
      ],
    },
    {
      id: "aviso-medico",
      heading: "7. Aviso médico importante (PrEP, I=I, Doxy-PEP y Agenda)",
      paragraphs: [
        "VESSEL incluye secciones informativas y de registro personal como estado serológico autodeclarado, recordatorios de PrEP / Doxy-PEP, DateDiary, alertas preventivas de exposición y guías de reducción de daños.",
      ],
      callout:
        "VESSEL NO es un servicio médico, dispositivo sanitario ni herramienta de diagnóstico o prescripción. Toda la información de salud es estrictamente autodeclarada por los usuarios o meramente orientativa y no reemplaza la consulta con profesionales de la salud habilitados.",
    },
    {
      id: "moderacion-y-bloqueos",
      heading: "8. Bloqueos, moderación y revisión",
      paragraphs: [
        "Podés aplicar límites graduales (silencio, cierre respetuoso) o bloqueo estricto en cualquier momento desde el chat, el radar o Ajustes -> Privacidad / Seguridad, y también podés desbloquear perfiles cuando lo decidas.",
        "Ante reportes de usuarios o infracciones graves, el equipo de moderación puede revisar el contenido estrictamente reportado, emitir advertencias, ocultar material o suspender cuentas sin obligación de reembolso cuando medie infracción grave verificada, salvo disposición legal en contrario. Podés solicitar revisión escribiendo desde tu correo registrado a privacidad@vessel.app.",
      ],
    },
    {
      id: "planes-y-suscripciones",
      heading: "9. Suscripciones pagas (Vessel Unlimited), cobros, cancelación y arrepentimiento",
      paragraphs: [
        "VESSEL ofrece una modalidad gratuita con límites operativos y planes pagos opcionales, como la suscripción Vessel Unlimited (mensual o anual) y pases temporales de visibilidad (como Destello). El precio total, la moneda, los impuestos aplicables y la frecuencia de cobro se muestran siempre de forma clara antes de confirmar el pago.",
      ],
      bullets: [
        "Renovación automática y cancelación simple: las suscripciones periódicas se renuevan automáticamente al finalizar cada ciclo salvo que las canceles antes de la fecha de renovación desde tu cuenta o el proveedor de cobro. Si cancelás, conservás los beneficios pagos hasta el fin del período ya abonado y no se emitirán nuevos cargos.",
        "Procesamiento seguro y discreción: los pagos se procesan mediante pasarelas externas certificadas PCI-DSS (tarjetas, Mercado Pago, Apple/Google Pay). VESSEL no almacena números completos de tarjeta ni códigos CVV y procura descriptores discretos en el resumen de cuenta.",
        "Cambios de precio: si modificamos el precio de una suscripción vigente te avisaremos con antelación razonable para que puedas cancelar antes de la próxima renovación.",
        "Derecho de arrepentimiento y consumidor: preservamos íntegramente los derechos irrenunciables de tu país, incluyendo el plazo legal de arrepentimiento de 10 días corridos en Argentina (art. 34 Ley 24.240), 14 días en la Unión Europea y Reino Unido, y 7 días en Brasil (art. 49 CDC). Para ejercerlo o pedir reembolsos por cobros indebidos escribí a privacidad@vessel.app o usá la tienda/pasarela correspondiente.",
      ],
    },
    {
      id: "responsabilidad",
      heading: "10. Limitación de responsabilidad",
      paragraphs: [
        "En la máxima medida permitida por la ley aplicable, VESSEL se presta \"tal cual es\" (as-is) y \"según disponibilidad\" durante la etapa beta, sin garantías implícitas de disponibilidad ininterrumpida. VESSEL y su titular no serán responsables por daños indirectos, incidentales, lucro cesante, pérdida de datos propia de la etapa beta, conductas de terceros usuarios ni hechos ocurridos durante encuentros presenciales.",
        "Cuando la ley admita topar la responsabilidad directa vinculada al funcionamiento del servicio, la responsabilidad agregada de VESSEL quedará limitada al mayor entre el monto efectivamente abonado por vos en los últimos 12 meses de suscripción o USD 50.",
        "Nada en estos Términos excluye ni limita derechos irrenunciables que te correspondan como persona consumidora o titular de datos bajo la normativa imperativa de tu país (incluyendo, en Argentina, la Ley 24.240 y el Código Civil y Comercial de la Nación).",
      ],
    },
    {
      id: "borrado-y-terminacion",
      heading: "11. Borrado de cuenta y continuidad del servicio",
      paragraphs: [
        "Podés borrar tu cuenta y tus datos asociados en cualquier momento y de forma directa desde Ajustes -> Sesión & Cuenta -> Borrar mi cuenta. Si tenés una suscripción paga vigente gestionada por una tienda o pasarela externa, recordá cancelarla también allí para evitar renovaciones.",
        "VESSEL puede actualizar, suspender o discontinuar funciones o el servicio avisando con anticipación razonable cuando las circunstancias técnicas o comerciales lo permitan.",
      ],
    },
    {
      id: "ley-aplicable",
      heading: "12. Ley aplicable y jurisdicción",
      paragraphs: [
        "Estos Términos se interpretan conforme a las leyes de la República Argentina (con competencia de los Tribunales Ordinarios de la Ciudad Autónoma de Buenos Aires ante falta de acuerdo amistoso), sin perjuicio de la aplicación obligatoria de las normas de orden público y protección al consumidor del país donde residas habitualmente.",
      ],
    },
  ],
};

const TERMS_EN: LegalDocument = {
  title: "Terms of Service",
  subtitle: `Version ${LEGAL_VERSION} · Updated ${LEGAL_LAST_UPDATED.en}`,
  versionLabel: "Beta · Proprietary software",
  summaryCallout:
    "In short: VESSEL is proprietary software and service currently in beta, with a free baseline tier and optional paid subscriptions (Vessel Unlimited). You receive a personal, revocable license to use the app—not rights to our source code or IP. You use VESSEL at your own risk: we are not liable for other users' actions, in-person meetings, or medical decisions.",
  sections: [
    {
      id: "what-is-vessel",
      heading: "1. What VESSEL Is, Intellectual Property & User License",
      paragraphs: [
        "VESSEL is a privately owned digital platform for consensual proximity discovery, private messaging, thematic groups, personal encounter logging, and harm-reduction tools for adults.",
        `All software, source and object code, interfaces, design systems, trademarks, logos, audio synthesis, and editorial materials in VESSEL (${LEGAL_COPYRIGHT_NOTICE}) are exclusive proprietary property of their owner and protected by copyright and intellectual-property laws worldwide.`,
        "Subject to your compliance with these Terms, VESSEL grants you a strictly personal, limited, non-exclusive, non-transferable, revocable license to access and use the app.",
        `Legal, billing, or privacy inquiries: ${LEGAL_PRIVACY_EMAIL}.`,
      ],
      bullets: [
        "You may not copy, redistribute, resell, sublicense, modify, decompile, reverse engineer, or extract source code from VESSEL.",
        "Automated scraping, bots, or commercial exploitation of user profiles or platform functionality without prior written permission are strictly prohibited.",
      ],
    },
    {
      id: "beta-stage",
      heading: "2. Beta Stage",
      paragraphs: [
        "VESSEL is currently in active beta testing. By using the service you acknowledge that:",
      ],
      bullets: [
        "Bugs, downtime, latency, or unexpected interruptions may occur without prior notice.",
        "Features, plan quotas, and operational limits may change, evolve, or be discontinued with reasonable notice.",
        "Even with safeguards and local/cloud storage, data loss (messages, media, diary logs, or settings) can happen during beta. Do not store irreplaceable data solely inside VESSEL.",
        "These Terms may be updated as the platform evolves; material updates will be notified in-app.",
      ],
    },
    {
      id: "eligibility",
      heading: "3. Eligibility & Age Requirement (18+ Only)",
      paragraphs: [
        "VESSEL is strictly restricted to adults aged 18 or older (or the age of legal majority in your jurisdiction, if higher). Creating or using an account constitutes your representation that you meet this requirement.",
      ],
      bullets: [
        "One account per person with your real age. Legal names are not required publicly; you may use a chosen codename or alias.",
        "You may not use the service if you have been permanently banned for violating these rules or are barred under applicable law.",
        "Any account belonging to a minor is terminated and deleted immediately upon detection.",
      ],
    },
    {
      id: "community-conduct",
      heading: "4. Rules of Conduct & Prohibited Behavior",
      paragraphs: [
        "VESSEL is built around explicit consent and mutual respect. You agree NOT to:",
      ],
      bullets: [
        "Harass, threaten, extort, dox, or post hate speech targeting gender identity, sexual orientation, HIV/serological status, body, race, origin, or background.",
        "Share non-consensual intimate images (NCII) or redistribute private photos, voice notes, vaults, or chats without explicit permission.",
        "Upload or facilitate Child Sexual Abuse Material or Exploitation (CSAM/CSAE): zero tolerance, immediate termination, and reporting to law enforcement.",
        "Impersonate others, operate bots/scrapers, send spam, or run financial scams.",
        "Engage in commercial sexual exploitation, human trafficking, or illegal drug sales. Educational harm-reduction discussions among consenting adults remain permitted.",
        "Coordinate encounters in public spaces where uninvolved third parties may be exposed or local laws violated.",
        "Probe, bypass access controls or plan quotas, commit payment fraud, or disrupt VESSEL's infrastructure.",
      ],
    },
    {
      id: "user-content",
      heading: "5. Your Content & Limited Operational License",
      paragraphs: [
        "You retain full ownership of the photos, voice messages, texts, and media you upload. You grant VESSEL only a limited, non-exclusive, revocable technical license to host, transmit, and display your content solely to the recipients and visibility scopes you select.",
        "We never sell your content or use it for third-party behavioral advertising. You confirm you hold all rights and consents required for any material you share.",
      ],
    },
    {
      id: "in-person-safety",
      heading: "6. In-Person Encounters & Personal Safety",
      paragraphs: [
        "VESSEL does not run criminal background checks and cannot verify the accuracy of user-submitted profiles or supervise offline meetings.",
      ],
      bullets: [
        "Use built-in safety flows (Pre-Flight / Clear Points, Tactical Pact, and 2-Phase Secure Waypoint) before revealing an exact address.",
        "Meet in a public place first, let a trusted friend know your plans, and trust your instincts.",
        "If anyone makes you feel unsafe, block them immediately, submit a report, and contact local emergency services.",
      ],
    },
    {
      id: "medical-disclaimer",
      heading: "7. Important Medical Disclaimer (PrEP, U=U, Doxy-PEP & Diary)",
      paragraphs: [
        "VESSEL includes optional self-reported sexual health fields, PrEP/Doxy-PEP trackers, DateDiary logs, preventive exposure alerts, and harm-reduction tips.",
      ],
      callout:
        "VESSEL is NOT a medical device, healthcare provider, or diagnostic tool. Health-related information is strictly self-reported or educational and never substitutes professional medical advice, testing, or treatment.",
    },
    {
      id: "moderation-blocking",
      heading: "8. Blocking, Moderation & Appeals",
      paragraphs: [
        "You can apply gradual boundaries or hard-block any user at any time, and review or unblock blocked users directly in Settings -> Privacy or Account -> Security.",
        "Moderators review only reported profiles/messages to enforce safety rules and may warn, remove content, or terminate accounts without refund for confirmed severe violations where permitted by law. To appeal a moderation decision, contact privacidad@vessel.app from your registered email.",
      ],
    },
    {
      id: "paid-subscriptions",
      heading: "9. Paid Subscriptions (Vessel Unlimited), Billing, Cancellation & Refunds",
      paragraphs: [
        "VESSEL provides a free tier with defined limits plus optional paid plans such as Vessel Unlimited (monthly or annual recurring subscriptions) and one-time visibility boosts (e.g., Flash). Total pricing, currency, applicable taxes, and billing intervals are always shown upfront prior to checkout.",
      ],
      bullets: [
        "Auto-renewal & easy cancellation: recurring subscriptions renew automatically at the end of each billing cycle unless canceled beforehand via your account or payment provider. Upon cancellation, paid benefits continue until the end of the current paid period with no further renewals.",
        "Secure billing & privacy: payments are handled by PCI-DSS certified third-party gateways (cards, Mercado Pago, Apple/Google Pay). VESSEL never stores full card numbers or CVV codes and uses discrete billing descriptors.",
        "Price changes: we provide advance notice before any subscription price increase takes effect so you can cancel prior to renewal.",
        "Consumer withdrawal & refund rights: all mandatory statutory cooling-off rights remain intact—including 10 calendar days in Argentina (Law 24.240 Art. 34), 14 days in the EU/UK, and 7 days in Brazil (CDC Art. 49)—along with refunds for billing errors or unauthorized charges via privacidad@vessel.app or the respective payment platform.",
      ],
    },
    {
      id: "liability",
      heading: "10. Limitation of Liability",
      paragraphs: [
        "To the maximum extent permitted by applicable law, VESSEL is provided \"AS IS\" and \"AS AVAILABLE\" during beta without implied warranties. VESSEL and its owner are not liable for indirect, incidental, or consequential damages, beta data loss, user-generated content, or offline interactions.",
        "Where direct liability limitation is permitted, VESSEL's aggregate liability arising out of the service shall not exceed the greater of the subscription fees you paid in the preceding 12 months or USD 50.",
        "Nothing in these Terms excludes or limits non-waivable statutory consumer or data-protection rights granted by the mandatory laws of your country of residence.",
      ],
    },
    {
      id: "deletion",
      heading: "11. Account Deletion & Service Changes",
      paragraphs: [
        "You may permanently delete your account and associated data at any time via Settings -> Session & Account -> Delete my account. If you hold an active external store/gateway subscription, please also cancel it through that billing provider to stop recurring charges.",
        "VESSEL may modify, suspend, or discontinue features or the service with reasonable advance notice whenever feasible.",
      ],
    },
    {
      id: "governing-law",
      heading: "12. Governing Law & Jurisdiction",
      paragraphs: [
        "These Terms are governed by the laws of the Argentine Republic (courts of Buenos Aires if amicable resolution fails), without prejudice to mandatory consumer-protection and data-privacy laws applicable in your jurisdiction of residence.",
      ],
    },
  ],
};

const TERMS_PT: LegalDocument = {
  title: "Termos de Uso",
  subtitle: `Versão ${LEGAL_VERSION} · Atualizado em ${LEGAL_LAST_UPDATED.pt}`,
  versionLabel: "Beta · Software proprietário",
  summaryCallout:
    "Em resumo: o VESSEL é software e serviço proprietário em fase beta, com acesso gratuito básico e assinaturas pagas opcionais (Vessel Unlimited). Concedemos uma licença pessoal e revogável para usar o app, sem cessão de código-fonte ou propriedade intelectual. Você usa por sua conta e risco: não respondemos por atos de terceiros, encontros presenciais ou decisões médicas.",
  sections: [
    {
      id: "what-is-vessel",
      heading: "1. O que é o VESSEL, propriedade intelectual e licença de uso",
      paragraphs: [
        "O VESSEL é uma plataforma digital privada para conexão consentida por proximidade, conversas privadas, grupos temáticos, agenda pessoal e redução de danos para pessoas adultas.",
        `Todo o software, código-fonte e objeto, design, interfaces, marcas, logotipos, síntese sonora e materiais editoriais do VESSEL (${LEGAL_COPYRIGHT_NOTICE}) são propriedade exclusiva de seu titular, protegidos pelas leis de direitos autorais e propriedade intelectual.`,
        "Enquanto você mantiver conta ativa e cumprir estes Termos, concedemos uma licença pessoal, limitada, não exclusiva, intransferível e revogável para usar o aplicativo.",
        `Contato jurídico, comercial ou de privacidade: ${LEGAL_PRIVACY_EMAIL}.`,
      ],
      bullets: [
        "É proibido copiar, redistribuir, revender, sublicenciar, modificar, descompilar, fazer engenharia reversa ou extrair o código-fonte do aplicativo.",
        "É proibido operar bots, scraping automatizado ou explorar comercialmente perfis ou recursos da plataforma sem autorização prévia por escrito.",
      ],
    },
    {
      id: "beta-stage",
      heading: "2. Fase Beta",
      paragraphs: [
        "O VESSEL está em fase beta (serviço comercial em evolução). Ao usar o app você reconhece que:",
      ],
      bullets: [
        "Podem ocorrer erros, lentidão ou interrupções temporárias sem aviso prévio.",
        "Recursos e limites dos planos podem mudar, evoluir ou ser descontinuados com aviso razoável.",
        "Mesmo com cuidados técnicos, perdas de dados (mensagens, fotos ou agenda) podem acontecer em uma versão beta. Não armazene nada insubstituível apenas aqui.",
        "Estes Termos podem evoluir com o serviço; mudanças relevantes serão avisadas no app.",
      ],
    },
    {
      id: "eligibility",
      heading: "3. Maioridade (+18 obrigatório)",
      paragraphs: [
        "O VESSEL é estritamente destinado a maiores de 18 anos (ou maioridade civil local, se superior). Ao criar ou usar uma conta você declara cumprir este requisito.",
      ],
      bullets: [
        "Uma conta por pessoa, com idade real. Você não precisa exibir seu nome civil: pode usar um codinome ou apelido.",
        "É proibido criar nova conta caso tenha sido suspenso por violar estas regras.",
        "Qualquer conta de menor de idade identificada será removida imediatamente.",
      ],
    },
    {
      id: "community-conduct",
      heading: "4. Regras de convivência e condutas proibidas",
      paragraphs: [
        "O VESSEL preza por consentimento explícito e respeito mútuo. É estritamente proibido:",
      ],
      bullets: [
        "Assédio, ameaças, extorsão, doxxing ou discurso de ódio contra identidade de gênero, orientação sexual, status sorológico, corpo ou origem.",
        "Compartilhamento íntimo sem consentimento (NCII), vazamento de álbuns privados ou prints sem autorização.",
        "Conteúdo sexual ou exploração de menores (CSAM/CSAE): tolerância zero, remoção imediata e denúncia às autoridades.",
        "Perfis falsos, bots, scraping automatizado, spam ou golpes financeiros.",
        "Exploração sexual comercial ou venda de drogas ilícitas. Conversas informativas sobre redução de danos entre adultos são permitidas.",
        "Marcar encontros em locais públicos com exposição involuntária de terceiros ou violação da lei local.",
        "Tentar violar a segurança, burlar cotas/cobranças ou interferir na infraestrutura do app.",
      ],
    },
    {
      id: "user-content",
      heading: "5. Seu conteúdo e licença operacional limitada",
      paragraphs: [
        "Você mantém a titularidade total das fotos, áudios e textos que envia. Concede ao VESSEL apenas uma licença técnica limitada e revogável para hospedar e exibir esse conteúdo exclusivamente aos destinatários escolhidos por você.",
        "Não vendemos seu conteúdo nem o utilizamos para publicidade comportamental.",
      ],
    },
    {
      id: "in-person-safety",
      heading: "6. Encontros presenciais e segurança",
      paragraphs: [
        "O VESSEL não realiza checagem de antecedentes nem garante a veracidade das informações declaradas nos perfis, e não controla o que acontece fora do app.",
      ],
      bullets: [
        "Use Pontos Claros, Pacto Tático e Waypoint Seguro em 2 fases antes de passar seu endereço exato.",
        "No primeiro encontro prefira local público e avise alguém de confiança.",
        "Em qualquer situação de risco, bloqueie, denuncie e acione os serviços de emergência locais.",
      ],
    },
    {
      id: "medical-disclaimer",
      heading: "7. Aviso médico importante (PrEP, I=I, Doxy-PEP e Agenda)",
      paragraphs: [
        "O VESSEL oferece campos opcionais de saúde sexual, lembretes de PrEP/Doxy-PEP, DateDiary, alertas preventivos e informações de redução de danos.",
      ],
      callout:
        "O VESSEL NÃO é serviço médico, dispositivo de saúde nem ferramenta diagnóstica. Os dados são autodeclarados ou meramente informativos e jamais substituem acompanhamento médico profissional.",
    },
    {
      id: "moderation-blocking",
      heading: "8. Bloqueios, moderação e recursos",
      paragraphs: [
        "Você pode aplicar limites graduais ou bloquear qualquer perfil a qualquer momento, além de revisar e desbloquear usuários em Ajustes -> Privacidade ou Conta -> Segurança.",
        "A moderação analisa apenas perfis e mensagens denunciados e pode suspender contas em caso de violação grave confirmada, sem direito a reembolso quando permitido por lei. Para contestar uma medida sobre sua conta, escreva do seu e-mail cadastrado para privacidad@vessel.app.",
      ],
    },
    {
      id: "paid-subscriptions",
      heading: "9. Assinaturas pagas (Vessel Unlimited), cobrança, cancelamento e arrependimento",
      paragraphs: [
        "O VESSEL oferece plano gratuito com limites definidos e planos pagos opcionais, como a assinatura Vessel Unlimited (mensal ou anual) e impulsos pontuais de visibilidade (como Destello). Preços, moeda, tributos e periodicidade são sempre exibidos antes da confirmação do pagamento.",
      ],
      bullets: [
        "Renovação automática e cancelamento simples: assinaturas recorrentes renovam automaticamente ao fim de cada ciclo, salvo cancelamento prévio na sua conta ou no provedor de pagamento. Ao cancelar, o acesso pago permanece até o fim do período já pago.",
        "Pagamentos seguros e descrição discreta: cobranças são processadas por intermediadores certificados PCI-DSS (cartões, Mercado Pago, Apple/Google Pay). O VESSEL não armazena número completo de cartão ou CVV.",
        "Reajustes: alterações de valor de assinaturas vigentes serão comunicadas com antecedência razoável para que você possa cancelar antes da renovação.",
        "Direito de arrependimento e consumidor: preservamos integralmente os direitos irrenunciáveis da legislação local, incluindo 7 dias corridos no Brasil (Art. 49 do CDC), 10 dias na Argentina (Art. 34 Lei 24.240) e 14 dias na UE/Reino Unido. Solicitações podem ser enviadas a privacidad@vessel.app.",
      ],
    },
    {
      id: "liability",
      heading: "10. Limitação de responsabilidade",
      paragraphs: [
        "Na máxima extensão permitida por lei, o VESSEL é fornecido \"no estado em que se encontra\" durante a fase beta, sem garantias de disponibilidade contínua. O VESSEL e seu titular não respondem por danos indiretos, perdas próprias da fase beta, condutas de terceiros ou fatos ocorridos fora do app.",
        "Onde permitido por lei, a responsabilidade total direta do VESSEL fica limitada ao maior valor entre o total pago por você nos últimos 12 meses de assinatura ou USD 50.",
        "Nada nestes Termos restringe direitos irrenunciáveis garantidos ao consumidor ou titular de dados pela legislação obrigatória do seu país (incluindo o CDC e a LGPD no Brasil).",
      ],
    },
    {
      id: "deletion",
      heading: "11. Exclusão de conta e encerramento",
      paragraphs: [
        "Você pode excluir sua conta e dados a qualquer momento em Ajustes -> Sessão & Conta -> Excluir minha conta. Caso possua assinatura recorrente ativa via loja ou gateway externo, lembre-se de cancelá-la lá para interromper futuras renovações.",
        "O VESSEL poderá alterar ou descontinuar recursos ou o serviço com aviso prévio razoável quando tecnicamente viável.",
      ],
    },
    {
      id: "governing-law",
      heading: "12. Lei aplicável e foro",
      paragraphs: [
        "Estes Termos são regidos pelas leis da República Argentina (foro de Buenos Aires na falta de solução amigável), sem prejuízo das normas obrigatórias de proteção ao consumidor e privacidade do seu país de residência (como o CDC e a LGPD no Brasil).",
      ],
    },
  ],
};

const PRIVACY_ES: LegalDocument = {
  title: "Política de privacidad",
  subtitle: `Versión ${LEGAL_VERSION} · Actualizado el ${LEGAL_LAST_UPDATED.es}`,
  versionLabel: "Zero-Tracking · Derechos reservados",
  summaryCallout:
    "En corto: recolectamos solo lo mínimo indispensable para que VESSEL funcione y gestionar tus suscripciones si elegís un plan pago, nunca vendemos tus datos ni usamos cookies o SDKs de publicidad comportamental. Tu salud sexual y perfil opcional se tratan solo con tu consentimiento expreso y podés borrar toda tu cuenta directamente desde Ajustes.",
  sections: [
    {
      id: "quien-cuida",
      heading: "1. Responsable del tratamiento y contacto de privacidad",
      paragraphs: [
        `VESSEL es una plataforma digital propietaria (${LEGAL_COPYRIGHT_NOTICE}) cuyo titular actúa como responsable del tratamiento de los datos personales recabados a través de la aplicación.`,
        `Para ejercer tus derechos de acceso, rectificación, portabilidad o supresión, o ante cualquier incidente de privacidad, escribinos desde tu correo registrado a ${LEGAL_PRIVACY_EMAIL}.`,
      ],
    },
    {
      id: "datos-recolectados",
      heading: "2. Qué datos recolectamos y para qué",
      paragraphs: [
        "Aplicamos minimización de datos desde el diseño (Privacy by Design). Solo procesamos:",
      ],
      bullets: [
        "Cuenta y autenticación: correo electrónico o identificador OAuth de Google (o UID anónimo en modo invitado), codename elegido y código de invitación si aplica. No guardamos contraseñas en texto plano.",
        "Perfil (opcional): edad visible, rol corporal, bio, intereses, disponibilidad de lugar, estado corporal y fotos públicas o álbumes con llave.",
        "Suscripciones y cobros (si contratás Vessel Unlimited o pases): plan elegido, identificador de transacción o comprobante, método general de pago, estado de vigencia/renovación y tokens provistos por la pasarela. Nunca almacenamos números completos de tarjeta ni CVV.",
        "Ubicación discretizada: para calcular proximidad usamos discretización espacial Google S2 / Geohash (~152 m) y rangos aproximados. Podés activar Modo Discreto, Modo Niebla o Modo Viajero en cualquier momento. La dirección exacta en un encuentro solo se libera si vos activás la Fase 2 del Waypoint Seguro.",
        "Interacciones y seguridad: mensajes privados o en grupos, pulsos, límites/bloqueos, denuncias de moderación y hashes criptográficos no reversibles (SHA-256) para prevenir spam, cuentas duplicadas o evasión de bloqueos por abuso.",
        "Almacenamiento local técnico: preferencias de tema, idioma, audio, caché offline e IndexedDB en tu propio dispositivo para que funcione la PWA. No usamos cookies de rastreo ni redes publicitarias.",
      ],
    },
    {
      id: "datos-sensibles",
      heading: "3. Datos especialmente sensibles (Salud sexual e identidad)",
      paragraphs: [
        "Usar VESSEL puede revelar orientación sexual o identidad de género, y además podés optar por cargar estado serológico, PrEP, I=I, Doxy-PEP, entradas en DateDiary o preferencias/kinks. La normativa mundial clasifica esto como datos sensibles o categorías especiales:",
      ],
      bullets: [
        "Son 100% opcionales: jamás estás obligado a completarlos para usar la app.",
        "Se procesan únicamente con tu consentimiento explícito para mostrar lo que elijas en tu ficha o gestionar tus recordatorios personales.",
        "Podés editarlos o borrarlos en cualquier momento, o eliminar toda tu cuenta.",
        "Nunca se venden, alquilan ni comparten con aseguradoras, empleadores o anunciantes.",
      ],
    },
    {
      id: "seguridad-honesta",
      heading: "4. Seguridad técnica y transparencia honesta",
      paragraphs: [
        "Protegemos los datos en tránsito mediante TLS/HTTPS, aplicamos reglas de aislamiento por propietario (Owner-only) en Firestore, eliminamos metadatos innecesarios al procesar imágenes locales, ciframos fotos de bóveda privada con AES-GCM y dibujamos marcas de agua dinámicas en pantalla cuando corresponde.",
      ],
      callout:
        "Transparencia honesta: ningún sistema web es 100% invulnerable ni puede impedir capturas de pantalla o fotos tomadas con otro teléfono. Además, los mensajes de chat actuales se almacenan con reglas de acceso estricto en servidor pero NO cuentan aún con cifrado de extremo a extremo (E2EE) completo en la nube.",
    },
    {
      id: "bases-legales",
      heading: "5. Bases legales internacionales de tratamiento",
      paragraphs: [
        "Según tu jurisdicción, tratamos tus datos personales sobre las siguientes bases legales:",
      ],
      bullets: [
        "Ejecución del servicio y contrato (art. 6.1.b GDPR / Ley 25.326): gestionar tu cuenta gratuita o tu suscripción paga Vessel Unlimited, radar, mensajería y grupos.",
        "Consentimiento explícito (art. 6.1.a y art. 9.2.a GDPR / art. 11 LGPD / art. 7 Ley 25.326): datos sensibles de salud sexual, orientación, kinks, geolocalización activa y álbumes privados.",
        "Interés legítimo de seguridad y prevención de abuso/fraude (art. 6.1.f GDPR): moderación de reportes, prevención de fraude en pagos/bots y cumplimiento de edad mínima +18.",
        "Cumplimiento de obligaciones legales y fiscales (art. 6.1.c GDPR): comprobantes impositivos o contables cuando corresponda, respuesta a requerimientos judiciales válidos o denuncia obligatoria ante CSAM.",
      ],
    },
    {
      id: "terceros-transferencias",
      heading: "6. Proveedores de infraestructura y transferencias internacionales",
      paragraphs: [
        "Para operar la plataforma utilizamos proveedores técnicos estrictamente necesarios: Google Firebase (Authentication, Cloud Firestore y Cloud Storage), Vercel Inc. (alojamiento web y funciones serverless) y pasarelas de pago certificadas cuando contratás un plan pago (como Mercado Pago o procesadores de tarjetas/billeteras digitales).",
        "Estos proveedores actúan como encargados de tratamiento bajo cláusulas contractuales estándar (SCCs) y marcos reconocidos de transferencia internacional cuando los servidores operan fuera de tu país. No integramos SDKs de publicidad ni vendemos datos personales a terceros.",
      ],
    },
    {
      id: "conservacion-y-borrado",
      heading: "7. Conservación y borrado definitivo",
      paragraphs: [
        "Conservamos tus datos mientras mantengas activa tu cuenta. Desde Ajustes -> Sesión & Cuenta -> Borrar mi cuenta podés ejecutar el borrado inmediato de tu perfil, álbumes, límites, dossiers, pulsos, membresía en grupos, mensajes enviados, almacenamiento local del dispositivo y tu usuario de autenticación.",
        "Los registros mínimos de facturación o comprobantes exigidos por normativa contable/impositiva, así como las copias técnicas de respaldo, se conservan exclusivamente durante los plazos legales obligatorios o ventanas de respaldo automático (máximo 30 días) de forma disociada o restringida.",
      ],
    },
    {
      id: "derechos-globales",
      heading: "8. Tus derechos en todo el mundo (AR, UE/UK, BR, EE.UU.)",
      paragraphs: [
        "Sin importar dónde vivas, podés acceder, rectificar, exportar (copia JSON en Ajustes / Diario), limitar, oponerte, retirar tu consentimiento y suprimir tus datos en cualquier momento.",
      ],
      bullets: [
        "Unión Europea y Reino Unido (GDPR / UK GDPR): respondemos dentro de un máximo de 30 días corridos y tenés derecho a reclamar ante tu Autoridad de Protección de Datos local o la ICO.",
        "Brasil (LGPD — Lei nº 13.709/2018): podés ejercer confirmación, acceso, corrección, anonimización, portabilidad, eliminación y revocación de consentimiento (art. 18 LGPD), y reclamar ante la ANPD.",
        "Estados Unidos / California (CCPA / CPRA): declaramos expresamente que NO vendemos ni compartimos (Do Not Sell or Share) información personal ni información personal sensible (SPI) para publicidad conductual, garantizando derecho a conocer, corregir, eliminar y no discriminación.",
        "Argentina (Ley 25.326): respondemos pedidos de acceso dentro de los 10 días corridos y pedidos de rectificación, actualización o supresión dentro de los 5 días hábiles.",
      ],
      callout:
        "Cláusula obligatoria AAIP (Argentina — Res. AAIP 14/2018): El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso 3 de la Ley Nº 25.326. La AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA, en su carácter de Órgano de Control de la Ley Nº 25.326, tiene la atribución de atender las denuncias y reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de las normas vigentes en materia de protección de datos personales.",
    },
    {
      id: "menores-y-cambios",
      heading: "9. Menores de edad y cambios en esta política",
      paragraphs: [
        "VESSEL es exclusivamente para personas mayores de 18 años. No recolectamos deliberadamente datos de menores y eliminamos de inmediato cualquier cuenta sospechada o confirmada de pertenecer a un menor.",
        "Si modificamos de forma sustancial esta política, te notificaremos dentro de la aplicación antes de que los cambios entren en vigencia.",
      ],
    },
  ],
};

const PRIVACY_EN: LegalDocument = {
  title: "Privacy Policy",
  subtitle: `Version ${LEGAL_VERSION} · Updated ${LEGAL_LAST_UPDATED.en}`,
  versionLabel: "Zero-Tracking · All rights reserved",
  summaryCallout:
    "In short: we collect only what is strictly necessary for VESSEL to work and process optional paid subscriptions, never sell your data, and use zero ad-tracking cookies or third-party ad SDKs. Sensitive health and profile data are strictly opt-in and you can permanently delete your account inside Settings at any time.",
  sections: [
    {
      id: "controller-contact",
      heading: "1. Data Controller & Privacy Contact",
      paragraphs: [
        `VESSEL is a privately owned proprietary service (${LEGAL_COPYRIGHT_NOTICE}). The service owner acts as Data Controller for personal information processed through the app.`,
        `To exercise your privacy rights (access, correction, portability, erasure) or report a security concern, write from your registered email to ${LEGAL_PRIVACY_EMAIL}.`,
      ],
    },
    {
      id: "data-collected",
      heading: "2. What Data We Collect & Why",
      paragraphs: [
        "Guided by Privacy by Design and data minimization, we process only:",
      ],
      bullets: [
        "Account & Authentication: email address or Google OAuth identifier (or anonymous guest UID), chosen codename, and beta invite code if used. Passwords are never stored in plain text.",
        "Optional Profile Fields: display age, role, bio, preferences, hosting/mobility status, body state, and public/private-vault photos.",
        "Subscriptions & Billing Data (if purchasing Vessel Unlimited or boosts): selected plan tier, receipt/transaction ID, payment method brand/last-4 summary, renewal status, and processor tokens. We never store full card numbers or CVV codes.",
        "Discretized Location: proximity uses spatial bucketing (Google S2 / Geohash ~152 m cells) and approximate ranges. Stealth, Fog, and Travel modes are available anytime. Exact coordinates are only shared if you manually unlock Phase 2 of a Secure Waypoint.",
        "Interactions & Abuse Prevention: direct and group messages, nudges/pulses, boundaries/blocks, moderation reports, and non-reversible cryptographic SHA-256 hashes used solely to prevent spam and ban evasion.",
        "Technical Local Storage: theme, language, audio, offline cache, and IndexedDB inside your device to run the PWA. We do not use advertising cookies or cross-site trackers.",
      ],
    },
    {
      id: "sensitive-data",
      heading: "3. Special Category / Sensitive Data",
      paragraphs: [
        "Using VESSEL may imply sexual orientation or gender identity, and you may optionally add serological status, PrEP, U=U, Doxy-PEP, DateDiary logs, or kinks. Global privacy laws classify these as Sensitive Personal Data:",
      ],
      bullets: [
        "100% optional: you are never required to submit health or sensitive attributes.",
        "Processed strictly on your explicit consent to display chosen badges or manage your personal reminders.",
        "Editable and deletable anytime inside your profile, diary, or via full account deletion.",
        "Never sold, rented, or shared with advertisers, insurers, or data brokers.",
      ],
    },
    {
      id: "honest-security",
      heading: "4. Security Safeguards & Honest Disclosures",
      paragraphs: [
        "We enforce TLS encryption in transit, owner-scoped Firestore Security Rules, local image metadata stripping, AES-GCM encryption for private vault photos, and dynamic viewing watermarks.",
      ],
      callout:
        "Honest disclosure: no web app is 100% immune to breaches or can prevent screenshots or external camera photos. Additionally, current chat messages are protected by server access rules but do not yet implement full end-to-end encryption (E2EE).",
    },
    {
      id: "legal-bases",
      heading: "5. International Lawful Bases",
      paragraphs: [
        "Depending on your country of residence, processing relies on:",
      ],
      bullets: [
        "Contract / Service performance (GDPR Art. 6(1)(b)): free account delivery or paid Vessel Unlimited subscriptions, radar, chat, and group delivery.",
        "Explicit consent (GDPR Art. 6(1)(a) & Art. 9(2)(a) / LGPD Art. 11 / Law 25.326 Art. 7): sensitive health/sexual data, active geolocation, and private vaults.",
        "Legitimate interests (GDPR Art. 6(1)(f)): platform security, payment-fraud & anti-abuse moderation, and 18+ enforcement.",
        "Legal & tax obligations (GDPR Art. 6(1)(c)): statutory billing/accounting retention, valid judicial orders, or mandatory CSAM reporting.",
      ],
    },
    {
      id: "processors-transfers",
      heading: "6. Infrastructure Processors & Cross-Border Transfers",
      paragraphs: [
        "VESSEL runs on Google Firebase (Authentication, Firestore, Storage), Vercel Inc. (hosting and serverless functions), and PCI-DSS certified payment gateways (such as Mercado Pago or card/digital-wallet processors) when you choose a paid plan. These processors operate under Standard Contractual Clauses (SCCs) and recognized cross-border safeguards. We never sell personal data.",
      ],
    },
    {
      id: "retention-deletion",
      heading: "7. Retention & Account Erasure",
      paragraphs: [
        "Data is retained only while your account remains active. Using Settings -> Session & Account -> Delete my account triggers immediate deletion of your profile, albums, boundaries, dossiers, pulses, group memberships, sent chat messages, local device storage, and authentication account.",
        "Minimal billing/tax records required by statutory accounting laws and automated infrastructure backups expire or remain restricted strictly within legal retention limits (rolling backups expire within 30 days).",
      ],
    },
    {
      id: "worldwide-rights",
      heading: "8. Your Worldwide Privacy Rights",
      paragraphs: [
        "Regardless of location, you may request access, correction, JSON portability, restriction, objection, consent withdrawal, or erasure.",
      ],
      bullets: [
        "EU & UK (GDPR / UK GDPR): responses within 30 days; right to lodge a complaint with your national Data Protection Authority or the UK ICO.",
        "Brazil (LGPD): full Article 18 rights including confirmation, access, correction, anonymization, portability, deletion, and complaint to the ANPD.",
        "United States / California (CCPA / CPRA): VESSEL does NOT sell or share personal information or Sensitive Personal Information (SPI) for cross-context behavioral advertising, and guarantees non-discrimination.",
        "Argentina (Law 25.326): 10 calendar days for access requests and 5 business days for rectification or erasure; AAIP acts as the supervisory authority.",
      ],
    },
    {
      id: "minors-updates",
      heading: "9. Minors (18+) & Policy Updates",
      paragraphs: [
        "VESSEL is strictly for adults 18+. We do not knowingly collect data from minors and promptly delete any underage account.",
        "Material changes to this policy will be announced inside the app prior to taking effect.",
      ],
    },
  ],
};

const PRIVACY_PT: LegalDocument = {
  title: "Política de Privacidade",
  subtitle: `Versão ${LEGAL_VERSION} · Atualizado em ${LEGAL_LAST_UPDATED.pt}`,
  versionLabel: "Zero-Tracking · Direitos reservados",
  summaryCallout:
    "Em resumo: coletamos apenas o mínimo indispensável para o VESSEL funcionar e processar assinaturas pagas opcionais, nunca vendemos seus dados e não usamos cookies ou SDKs de publicidade. Dados sensíveis são 100% opcionais e você pode excluir sua conta e dados diretamente em Ajustes.",
  sections: [
    {
      id: "controller-contact",
      heading: "1. Controlador dos dados e contato",
      paragraphs: [
        `O VESSEL é um serviço e software proprietário (${LEGAL_COPYRIGHT_NOTICE}), cujo titular atua como controlador dos dados pessoais tratados no aplicativo.`,
        `Para exercer seus direitos (acesso, correção, portabilidade, eliminação) ou relatar questões de privacidade, escreva do seu e-mail cadastrado para ${LEGAL_PRIVACY_EMAIL}.`,
      ],
    },
    {
      id: "data-collected",
      heading: "2. Quais dados coletamos e para quê",
      paragraphs: [
        "Seguindo Privacidade desde a Concepção (Privacy by Design), processamos apenas:",
      ],
      bullets: [
        "Conta e autenticação: e-mail ou identificador Google OAuth (ou UID anônimo no modo convidado), codinome escolhido e código de convite quando aplicável.",
        "Perfil opcional: idade exibida, papel, bio, preferências, disponibilidade de local e fotos públicas ou cofres privados.",
        "Assinaturas e cobrança (caso contrate o Vessel Unlimited ou impulsos): plano escolhido, identificador da transação/recibo, bandeira ou resumo do meio de pagamento, status de renovação e tokens do gateway. Nunca armazenamos número completo de cartão nem código CVV.",
        "Localização discretizada: utilizamos discretização espacial Google S2 / Geohash (~152 m) e faixas aproximadas. Você pode ativar Modo Discreto, Modo Névoa ou Modo Viajante a qualquer momento. Endereços exatos só são liberados na Fase 2 do Waypoint Seguro.",
        "Interações e segurança: mensagens privadas e de grupos, toques, bloqueios/limites, denúncias e hashes SHA-256 irreversíveis contra spam e evasão de banimentos.",
        "Armazenamento local técnico: preferências de tema, idioma, áudio e cache offline/IndexedDB no dispositivo. Zero cookies de rastreamento publicitário.",
      ],
    },
    {
      id: "sensitive-data",
      heading: "3. Dados pessoais sensíveis (Saúde sexual e identidade)",
      paragraphs: [
        "O uso do VESSEL pode envolver orientação sexual, identidade de gênero e dados opcionais como status sorológico, PrEP, I=I, Doxy-PEP, DateDiary ou fetiches:",
      ],
      bullets: [
        "São 100% opcionais e tratados exclusivamente mediante seu consentimento expresso e específico (Art. 11 da LGPD / Art. 9 GDPR).",
        "Você pode editar, ocultar ou apagar esses dados a qualquer momento.",
        "Nunca são vendidos, alugados ou compartilhados para publicidade ou terceiros comerciais.",
      ],
    },
    {
      id: "honest-security",
      heading: "4. Segurança técnica e transparência honesta",
      paragraphs: [
        "Utilizamos HTTPS/TLS em trânsito, regras estritas de acesso por proprietário no Firestore, remoção de metadados locais de imagens, criptografia AES-GCM em cofres privados e marca d'água dinâmica.",
      ],
      callout:
        "Transparência honesta: nenhum sistema web é 100% imune a ataques nem impede capturas de tela ou fotos com outro aparelho. Além disso, as mensagens atuais não contam ainda com criptografia ponta a ponta (E2EE) na nuvem.",
    },
    {
      id: "legal-bases",
      heading: "5. Bases legais internacionais",
      paragraphs: [
        "O tratamento apoia-se em execução do serviço e contrato (plano gratuito e assinaturas pagas Vessel Unlimited), consentimento explícito para dados sensíveis e geolocalização ativa, legítimo interesse em segurança e prevenção de fraudes/abusos (+18), e cumprimento de obrigação legal e fiscal.",
      ],
    },
    {
      id: "processors-transfers",
      heading: "6. Provedores e transferências internacionais",
      paragraphs: [
        "Operamos sobre Google Firebase (Authentication, Firestore, Storage), Vercel Inc. e intermediadores de pagamento certificados (como Mercado Pago e processadores de cartões/carteiras digitais) ao contratar planos pagos, sob cláusulas contratuais padrão e garantias internacionais aplicáveis.",
      ],
    },
    {
      id: "retention-deletion",
      heading: "7. Retenção e exclusão definitiva",
      paragraphs: [
        "Você pode apagar sua conta e seus dados a qualquer momento em Ajustes -> Sessão & Conta -> Excluir minha conta, removendo perfil, álbuns, limites, dossiês, toques, saída de grupos, mensagens enviadas, armazenamento local e conta de autenticação. Registros fiscais mínimos exigidos por lei permanecem apenas pelo prazo legal e backups técnicos expiram em até 30 dias.",
      ],
    },
    {
      id: "worldwide-rights",
      heading: "8. Seus direitos no Brasil e no mundo",
      paragraphs: [
        "Garantimos acesso, retificação, portabilidade, oposição, revogação de consentimento e eliminação em qualquer jurisdição:",
      ],
      bullets: [
        "Brasil (LGPD — Lei nº 13.709/2018): todos os direitos do Art. 18 (confirmação, acesso, correção, anonimização, portabilidade, eliminação e revogação) e direito de petição à ANPD.",
        "União Europeia e Reino Unido (GDPR / UK GDPR): prazo de até 30 dias e reclamação junto à autoridade supervisora local ou ICO.",
        "Estados Unidos / Califórnia (CCPA / CPRA): não vendemos nem compartilhamos dados pessoais ou sensíveis (SPI) para publicidade.",
        "Argentina (Lei 25.326): prazos de 10 dias corridos (acesso) e 5 dias úteis (retificação/exclusão), sob fiscalização da AAIP.",
      ],
    },
    {
      id: "minors-updates",
      heading: "9. Menores de 18 anos e atualizações",
      paragraphs: [
        "O VESSEL é exclusivo para maiores de 18 anos. Contas de menores são excluídas imediatamente. Alterações relevantes nesta política serão comunicadas no aplicativo.",
      ],
    },
  ],
};

export function getTermsDocument(lang: SupportedLanguage): LegalDocument {
  if (lang === "en") return TERMS_EN;
  if (lang === "pt") return TERMS_PT;
  return TERMS_ES;
}

export function getPrivacyDocument(lang: SupportedLanguage): LegalDocument {
  if (lang === "en") return PRIVACY_EN;
  if (lang === "pt") return PRIVACY_PT;
  return PRIVACY_ES;
}
