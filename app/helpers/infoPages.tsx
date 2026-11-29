// Static content for legal and trust pages. Placeholders must be reviewed legally before going live.
export type InfoSection = { h: string; p: string[] };
export type InfoPage = { title: string; kicker: string; intro: string; draft?: boolean; sections: InfoSection[] };

export const infoPages: Record<string, InfoPage> = {
  regeln: {
    title: "Community-Regeln",
    kicker: "Vertrauen & Qualität",
    intro:
      "vlori lebt von seriösem, fachlichem Austausch – nur so kann das Netzwerk gesund wachsen. Diese Regeln gelten für Profile, Projekte, Nachrichten und Community-Beiträge.",
    sections: [
      { h: "1. Echte Identitäten", p: ["Profile gehören realen Personen bzw. existierenden Unternehmen. Fake-Profile, Mehrfachkonten und Identitätsdiebstahl führen zur Sperrung."] },
      { h: "2. Wahrheitsgemäße Angaben", p: ["Module, Zertifizierungen, Referenzen und Tagessätze müssen den Tatsachen entsprechen. Zertifikate können zur Verifizierung angefordert werden.", "Projekte müssen real und besetzbar sein. Reine Datensammel-Ausschreibungen sind untersagt."] },
      { h: "3. Respektvoller Umgang", p: ["Keine Beleidigungen, Diskriminierung oder persönlichen Angriffe. Kritik bleibt sachlich."] },
      { h: "4. Keine Werbung und kein Spam", p: ["Massenanschreiben, Kettennachrichten und unaufgeforderte Werbung sind nicht erlaubt. Kooperationsangebote gehören in die Kategorie „Kooperation“."] },
      { h: "5. Vertraulichkeit", p: ["Teilen Sie keine vertraulichen Kundeninformationen, internen Dokumente oder personenbezogene Daten Dritter. Keine Bankdaten über Nachrichten."] },
      { h: "6. Schutzrechte", p: ["Keine Verbreitung urheberrechtlich geschützter Inhalte (z. B. SAP-Schulungsunterlagen). SAP und Produktnamen dürfen nur beschreibend verwendet werden."] },
      { h: "7. Melden & Moderation", p: ["Über „Melden“ können Sie Verstöße vertraulich anzeigen. Das Moderationsteam prüft Meldungen zeitnah und kann Inhalte entfernen oder Konten einschränken."] },
    ],
  },
  impressum: {
    title: "Impressum",
    kicker: "Rechtliches",
    intro: "Angaben gemäß § 5 DDG.",
    draft: true,
    sections: [
      { h: "Anbieter", p: ["[Firmenname / Name des Betreibers]", "[Straße Hausnummer]", "[PLZ Ort]", "Deutschland"] },
      { h: "Kontakt", p: ["E-Mail: [kontakt@ihre-domain.de]", "Telefon: [optional]"] },
      { h: "Vertretungsberechtigt", p: ["[Geschäftsführer/in]"] },
      { h: "Registereintrag & USt-ID", p: ["[Registergericht, Registernummer]", "[USt-IdNr. gemäß § 27a UStG]"] },
      { h: "Unabhängigkeit", p: ["vlori ist eine unabhängige Plattform und wird nicht von der SAP SE betrieben, gesponsert oder offiziell unterstützt. SAP, SAP Fiori und genannte Produktnamen sind Marken der SAP SE."] },
    ],
  },
  datenschutz: {
    title: "Datenschutzerklärung",
    kicker: "Rechtliches",
    intro: "Wir verarbeiten personenbezogene Daten nur, soweit es für den Betrieb der Plattform erforderlich ist (Art. 5 DSGVO – Datenminimierung).",
    draft: true,
    sections: [
      { h: "1. Verantwortlicher", p: ["[Name und Anschrift des Verantwortlichen gemäß Impressum]"] },
      { h: "2. Verarbeitete Daten", p: ["Kontodaten (Name, E-Mail, Passwort-Hash), Profilangaben (Module, Erfahrung, Standort, Tagessatz, Verfügbarkeit), Projektdaten, Nachrichten, Community-Beiträge sowie technische Protokolldaten."] },
      { h: "3. Zwecke & Rechtsgrundlagen", p: ["Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO) für Konto, Profil, Matching und Nachrichten; berechtigtes Interesse (lit. f) für Sicherheit und Missbrauchsschutz; Einwilligung (lit. a) für optionale Benachrichtigungen."] },
      { h: "4. Matching & KI-Assistenten", p: ["Der Match Score wird regelbasiert aus Ihren Profilangaben berechnet und ist für Sie nachvollziehbar erklärt. Beim KI-Import eines Lebenslaufs wird der Text zur Strukturierung an einen KI-Dienstleister übermittelt; das Ergebnis prüfen Sie vor dem Speichern. Es erfolgt keine ausschließlich automatisierte Entscheidung im Sinne von Art. 22 DSGVO."] },
      { h: "5. Sichtbarkeit", p: ["Expertenprofile sind für registrierte Nutzer sichtbar. Nachrichten sind nur für Absender und Empfänger einsehbar."] },
      { h: "6. Speicherdauer", p: ["Daten werden gelöscht, sobald Sie Ihr Konto löschen, soweit keine gesetzlichen Aufbewahrungspflichten bestehen."] },
      { h: "7. Ihre Rechte", p: ["Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Beschwerde bei einer Aufsichtsbehörde (Art. 15–21, 77 DSGVO)."] },
    ],
  },
  agb: {
    title: "Allgemeine Geschäftsbedingungen",
    kicker: "Rechtliches",
    intro: "Nutzungsbedingungen für die Plattform vlori.",
    draft: true,
    sections: [
      { h: "§ 1 Geltungsbereich", p: ["Diese AGB gelten für die Nutzung der Plattform durch Beraterinnen, Berater und Unternehmen."] },
      { h: "§ 2 Leistungen", p: ["vlori stellt eine Plattform zur Veröffentlichung von SAP-Projekten, zur Darstellung von Expertenprofilen, zum Matching und zur Vernetzung bereit. vlori wird nicht Vertragspartei zwischen Beratern und Unternehmen."] },
      { h: "§ 3 Kosten", p: ["Die Nutzung ist in der aktuellen Phase kostenlos. Künftige kostenpflichtige Zusatzleistungen werden vor Buchung transparent ausgewiesen und sind optional."] },
      { h: "§ 4 Pflichten der Nutzer", p: ["Nutzer sichern wahrheitsgemäße Angaben zu und beachten die Community-Regeln."] },
      { h: "§ 5 Haftung", p: ["Für Inhalte von Nutzern sowie das Zustandekommen und die Durchführung von Projekten übernimmt vlori keine Haftung, soweit gesetzlich zulässig."] },
      { h: "§ 6 Kündigung", p: ["Konten können jederzeit gelöscht werden."] },
    ],
  },
  kontakt: {
    title: "Kontakt",
    kicker: "Wir sind für Sie da",
    intro: "Fragen zur Plattform, zu Verifizierungen, Partnerschaften oder Presse? Schreiben Sie uns.",
    sections: [
      { h: "Allgemeine Anfragen", p: ["[kontakt@ihre-domain.de]"] },
      { h: "Verifizierung von Profilen & Unternehmen", p: ["[verifizierung@ihre-domain.de] – bitte Handelsregisterauszug bzw. Zertifikatsnachweise beifügen."] },
      { h: "Partnerschaften, Events & Werbung", p: ["[partner@ihre-domain.de]"] },
      { h: "Meldungen & Moderation", p: ["Nutzen Sie bevorzugt die Funktion „Melden“ direkt am Inhalt."] },
    ],
  },
};