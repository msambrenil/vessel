import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { LegalCommunityFooter } from "@/components/legal/LegalCommunityFooter";
import { LegalDocumentView } from "@/components/legal/LegalDocumentView";

describe("Legal Proprietary Footer & Global Terms/Privacy Pages", () => {
  it("renderiza el footer propietario cálido con beta, © 2026 VESSEL, Términos y Privacidad en es, en y pt", () => {
    const { rerender } = render(<LegalCommunityFooter language="es" />);
    const footer = screen.getByTestId("legal-community-footer");
    expect(footer).toHaveTextContent(
      /VESSEL está en beta\s*·\s*© 2026 VESSEL\s*·\s*Términos\s*·\s*Privacidad/i
    );
    expect(screen.queryByTestId("legal-link-license")).toBeNull();
    expect(footer).not.toHaveTextContent(/AGPL|software libre/i);
    expect(screen.getByTestId("legal-link-terms")).toHaveAttribute(
      "href",
      "/terminos"
    );
    expect(screen.getByTestId("legal-link-privacy")).toHaveAttribute(
      "href",
      "/privacidad"
    );

    rerender(<LegalCommunityFooter language="en" />);
    expect(screen.getByTestId("legal-community-footer")).toHaveTextContent(
      /VESSEL is in beta\s*·\s*© 2026 VESSEL\s*·\s*Terms\s*·\s*Privacy/i
    );
    expect(screen.getByTestId("legal-link-terms")).toHaveTextContent("Terms");
    expect(screen.getByTestId("legal-link-privacy")).toHaveTextContent("Privacy");

    rerender(<LegalCommunityFooter language="pt" />);
    expect(screen.getByTestId("legal-community-footer")).toHaveTextContent(
      /VESSEL está em beta\s*·\s*© 2026 VESSEL\s*·\s*Termos\s*·\s*Privacidade/i
    );
    expect(screen.getByTestId("legal-link-terms")).toHaveTextContent("Termos");
    expect(screen.getByTestId("legal-link-privacy")).toHaveTextContent(
      "Privacidade"
    );
  });

  it("LegalDocumentView muestra Términos propietarios con © 2026 VESSEL, suscripciones pagas, +18 y aviso médico en es, en y pt", () => {
    render(<LegalDocumentView docType="terms" initialLanguage="es" />);

    const container = screen.getByTestId("legal-doc-terms");
    expect(container).toHaveTextContent("Términos y condiciones");
    expect(container).toHaveTextContent(/Software propietario/i);
    expect(screen.getByTestId("legal-copyright-notice")).toHaveTextContent(
      /© 2026 VESSEL · Todos los derechos reservados/
    );
    expect(container).toHaveTextContent(/Vessel Unlimited/i);
    expect(container).toHaveTextContent(/arrepentimiento/i);
    expect(container).toHaveTextContent(/mayores de 18 años/i);
    expect(container).toHaveTextContent(/NO es un servicio médico/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);

    fireEvent.click(screen.getByTestId("legal-lang-en"));
    expect(container).toHaveTextContent("Terms of Service");
    expect(container).toHaveTextContent(/Proprietary software/i);
    expect(screen.getByTestId("legal-copyright-notice")).toHaveTextContent(
      /© 2026 VESSEL · All rights reserved/
    );
    expect(container).toHaveTextContent(/Paid Subscriptions/i);
    expect(container).toHaveTextContent(/NOT a medical device/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);

    fireEvent.click(screen.getByTestId("legal-lang-pt"));
    expect(container).toHaveTextContent("Termos de Uso");
    expect(container).toHaveTextContent(/Software proprietário/i);
    expect(screen.getByTestId("legal-copyright-notice")).toHaveTextContent(
      /© 2026 VESSEL · Todos os direitos reservados/
    );
    expect(container).toHaveTextContent(/Assinaturas pagas/i);
    expect(container).toHaveTextContent(/NÃO é serviço médico/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);
  });

  it("LegalDocumentView muestra Política de privacidad propietaria con facturación, AAIP (Ley 25.326), GDPR, LGPD y CCPA/CPRA", () => {
    render(<LegalDocumentView docType="privacy" initialLanguage="es" />);

    const container = screen.getByTestId("legal-doc-privacy");
    expect(container).toHaveTextContent("Política de privacidad");
    expect(container).toHaveTextContent(/plataforma digital propietaria/i);
    expect(container).toHaveTextContent(/Suscripciones y cobros/i);
    expect(container).toHaveTextContent(/AGENCIA DE ACCESO A LA INFORMACIÓN PÚBLICA/i);
    expect(container).toHaveTextContent(/GDPR/);
    expect(container).toHaveTextContent(/LGPD/);
    expect(container).toHaveTextContent(/CCPA \/ CPRA/);
    expect(container).toHaveTextContent(/S2 \/ Geohash/);
    expect(container).toHaveTextContent(/NO cuentan aún con cifrado de extremo a extremo/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);

    fireEvent.click(screen.getByTestId("legal-lang-en"));
    expect(container).toHaveTextContent("Privacy Policy");
    expect(container).toHaveTextContent(/Subscriptions & Billing Data/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);

    fireEvent.click(screen.getByTestId("legal-lang-pt"));
    expect(container).toHaveTextContent("Política de Privacidade");
    expect(container).toHaveTextContent(/Assinaturas e cobrança/i);
    expect(container).not.toHaveTextContent(/AGPL-3\.0/i);
  });
});
