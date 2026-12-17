// vlori – Benachrichtigungen per E-Mail.
// Reine Logik ohne Abhängigkeiten: Datenbank und Versand werden hereingereicht,
// damit sich alles ohne Server testen lässt (siehe tools/test-notify.mjs).
//
// Ereignisse:
//   interests INSERT  → die angefragte Seite bekommt eine Mail (Anfrage oder Einladung)
//   interests UPDATE  → angenommen: beide bekommen den Kontakt · abgelehnt: die anfragende Seite
//   projects  INSERT  → Berater mit eingeschaltetem Projekt-Alarm ab ihrem Mindest-Score
//   Zeitplan (täglich) → Erinnerung einen Werktag vor Fristende, Hinweis bei Fristablauf
// Jede Mail hat einen festen Schlüssel und geht höchstens einmal raus (notifications_log).

export function createNotifier({ db, send, appUrl, V, now = () => new Date() }) {
  const base = String(appUrl || "").replace(/\/+$/, "");
  const link = (hash) => `${base}/app.html#${hash}`;
  const MAX_ALERTS = 500;
  const ALARM_DAY_CAP = 1000;      // höchstens so viele Alarm-Mails pro Tag insgesamt (schützt Kontingent und Absender-Ruf)
  const ALARM_OWNER_PROJECTS = 2;  // höchstens zwei Projekte pro Unternehmen und Tag lösen Alarme aus

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // Schlichte Mail: Text und gleichwertiges HTML, keine Bilder, kein Tracking.
  // Texte von Nutzern (Titel, Firmenname, Namen) dürfen keine Kopfzeilen bilden und keine klickbaren Links werden
  const defang = (s) => String(s ?? "").replace(/[\r\n\t]+/g, " ").replace(/\b(?:https?|ftp):\/\//gi, "").replace(/\bwww\./gi, "www ");
  function compose(to, subject, lines, cta) {
    subject = defang(subject).replace(/\s{2,}/g, " ").slice(0, 150);
    lines = lines.map((l) => defang(l).replace(/(\S+@\S+)/g, (m) => m)); // E-Mail-Adressen bleiben lesbar
    const text = lines.join("\n\n") + (cta ? `\n\n${cta.label}: ${cta.url}` : "") +
      `\n\n—\nvlori · SAP-Projektnetzwerk\nEinstellungen: ${link("/profil")}`;
    const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f5f5f7;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;color:#1d1d1f">` +
      `<div style="max-width:520px;margin:0 auto;padding:28px 16px"><div style="background:#fff;border-radius:18px;padding:28px 24px">` +
      `<p style="margin:0 0 18px;font:500 20px Georgia,serif">vlori<span style="color:#e3a83b">.</span></p>` +
      lines.map((l) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.5">${esc(l)}</p>`).join("") +
      (cta ? `<p style="margin:22px 0 4px"><a href="${esc(cta.url)}" style="display:inline-block;background:#1f4fbf;color:#fff;text-decoration:none;padding:12px 22px;border-radius:980px;font-size:16px">${esc(cta.label)}</a></p>` : "") +
      `</div><p style="font-size:12px;color:#6e6e73;text-align:center;margin:16px 0 0">vlori · SAP-Projektnetzwerk · <a href="${esc(link("/profil"))}" style="color:#6e6e73">Einstellungen</a></p></div></body></html>`;
    return { to, subject, text, html };
  }

  // Erst reservieren, dann senden: parallele Webhooks verschicken dieselbe Mail nicht doppelt
  async function once(key, mailFn) {
    if (db.claim) { if (!(await db.claim(key))) return { key, skipped: "schon gesendet" }; }
    else if (await db.wasSent(key)) return { key, skipped: "schon gesendet" };
    let mail;
    try {
      mail = await mailFn();
      if (!mail || !mail.to) return { key, skipped: "keine Adresse" };
      await send(mail);
    } catch (e) { if (db.release) await db.release(key); throw e; }
    if (!db.claim) await db.markSent(key);
    return { key, sent: mail.to, subject: mail.subject };
  }

  const fmt = (d) => (V.fmtDate ? V.fmtDate(d) : new Date(d).toISOString().slice(0, 10));

  /* ---------- Anfragen und Einladungen ---------- */
  async function onInterestInsert(i) {
    const due = fmt(V.deadline(i.created_at));
    if (i.initiator === "berater") {
      return [await once(`neu:${i.id}`, async () => compose(
        await db.getUserEmail(i.owner_id),
        `Neue Anfrage für „${i.project_title}“`,
        [
          `${i.consultant_name} interessiert sich für Ihr Projekt „${i.project_title}“.`,
          i.message ? `Nachricht: „${i.message}“` : "",
          `Bitte antworten Sie bis ${due}. Danach gilt die Anfrage als abgesagt.`
        ].filter(Boolean),
        { label: "Anfrage ansehen", url: link(`/projekt/${i.project_id}`) }
      ))];
    }
    return [await once(`einladung:${i.id}`, async () => compose(
      await db.getUserEmail(i.consultant_id),
      `Einladung von ${i.company_name}: „${i.project_title}“`,
      [
        `${i.company_name} möchte Sie für das Projekt „${i.project_title}“.`,
        i.message ? `Nachricht: „${i.message}“` : "",
        `Wenn Sie annehmen, sehen beide Seiten die E-Mail-Adresse der anderen. Bitte antworten Sie bis ${due}.`
      ].filter(Boolean),
      { label: "Einladung ansehen", url: link(`/projekt/${i.project_id}`) }
    ))];
  }

  async function onInterestUpdate(i, old) {
    if (!old || old.status === i.status) return [];
    if (i.status === "angenommen") {
      return [
        await once(`frei:${i.id}:berater`, async () => compose(
          i.consultant_email || await db.getUserEmail(i.consultant_id),
          `Kontakt freigegeben: „${i.project_title}“`,
          [`${i.company_name} und Sie haben zugestimmt.`, `Sie erreichen das Unternehmen unter ${i.company_email}.`],
          { label: "Projekt ansehen", url: link(`/projekt/${i.project_id}`) }
        )),
        await once(`frei:${i.id}:firma`, async () => compose(
          i.company_email || await db.getUserEmail(i.owner_id),
          `Kontakt freigegeben: ${i.consultant_name}`,
          [`${i.consultant_name} und Sie haben für „${i.project_title}“ zugestimmt.`, `Sie erreichen die Person unter ${i.consultant_email}.`],
          { label: "Projekt ansehen", url: link(`/projekt/${i.project_id}`) }
        ))
      ];
    }
    if (i.status === "abgelaufen") return [await expiredMail(i)];
    // Projekt besetzt: Berater mit offener Anfrage oder Einladung erfahren es sofort, statt nach Fristablauf
    if (i.status === "geschlossen") {
      return [await once(`besetzt:${i.id}`, async () => compose(
        await db.getUserEmail(i.consultant_id),
        `Projekt besetzt: „${i.project_title}“`,
        [`${i.company_name} hat „${i.project_title}“ besetzt. Ihre ${i.initiator === "berater" ? "Anfrage" : "Einladung"} ist damit erledigt.`, "Weitere passende Projekte finden Sie in vlori."],
        { label: "Projekte ansehen", url: link("/projekte") }
      ))];
    }
    if (i.status === "abgelehnt") {
      const toConsultant = i.initiator === "berater";
      return [await once(`absage:${i.id}`, async () => compose(
        await db.getUserEmail(toConsultant ? i.consultant_id : i.owner_id),
        toConsultant ? `Absage für „${i.project_title}“` : `Einladung abgelehnt: „${i.project_title}“`,
        toConsultant
          ? [`${i.company_name} hat sich für „${i.project_title}“ anders entschieden.`, "Danke für Ihr Interesse. Weitere passende Projekte finden Sie in vlori."]
          : [`${i.consultant_name} hat die Einladung zu „${i.project_title}“ abgelehnt.`, "Unter dem Projekt sehen Sie weitere passende Berater."],
        toConsultant ? { label: "Projekte ansehen", url: link("/projekte") } : { label: "Projekt ansehen", url: link(`/projekt/${i.project_id}`) }
      ))];
    }
    return [];
  }

  /* ---------- Projekt-Alarm ---------- */
  async function onProjectInsert(p) {
    if (p.status && p.status !== "offen") return [];
    const day = now().toISOString().slice(0, 10);
    let budget = MAX_ALERTS;
    if (db.countSent) {
      if ((await db.countSent(`alarmowner:${p.owner}:${day}:`)) >= ALARM_OWNER_PROJECTS) return [{ skipped: "Alarm-Tageslimit des Unternehmens" }];
      budget = Math.min(budget, ALARM_DAY_CAP - (await db.countSent(`alarm:${day}:`)));
      if (budget <= 0) return [{ skipped: "Alarm-Tageslimit erreicht" }];
      await db.markSent(`alarmowner:${p.owner}:${day}:${p.id}`);
    }
    const people = (await db.listAlertConsultants(p.modules || [])).slice(0, MAX_ALERTS);
    const out = [];
    let sentCount = 0;
    for (const c of people) {
      if (c.id === p.owner) continue;
      if (sentCount >= budget) break;
      const m = V.match(c, p);
      const min = c.notify_min_score || 70;
      if (m.score < min) continue;
      const good = m.reasons.filter((r) => r.ok === true).slice(0, 3).map((r) => r.t);
      out.push(await once(`alarm:${p.id}:${c.id}`, async () => compose(
        await db.getUserEmail(c.id),
        `Neues Projekt mit Match Score ${m.score}: ${p.title}`,
        [
          `${p.company || "Ein Unternehmen"} sucht für „${p.title}“.`,
          `Ihr Match Score: ${m.score} von 100.`,
          good.length ? "Was passt: " + good.join(" · ") : ""
        ].filter(Boolean),
        { label: "Projekt ansehen", url: link(`/projekt/${p.id}`) }
      )));
      if (out.at(-1) && out.at(-1).sent) { sentCount++; if (db.countSent) await db.markSent(`alarm:${day}:${p.id}:${c.id}`); }
    }
    return out;
  }

  /* ---------- Fristablauf: die anfragende Seite erfährt einmal, dass keine Antwort kam ---------- */
  function expiredMail(i) {
    const responderIsOwner = i.initiator === "berater";
    return once(`abgelaufen:${i.id}`, async () => compose(
      await db.getUserEmail(responderIsOwner ? i.consultant_id : i.owner_id),
      `Keine Antwort: „${i.project_title}“`,
      [
        responderIsOwner
          ? `${i.company_name} hat auf Ihre Anfrage zu „${i.project_title}“ nicht innerhalb der Frist geantwortet. Sie gilt als abgesagt.`
          : `${i.consultant_name} hat auf Ihre Einladung zu „${i.project_title}“ nicht innerhalb der Frist geantwortet.`,
        responderIsOwner ? "Weitere passende Projekte finden Sie in vlori." : "Unter dem Projekt sehen Sie weitere passende Berater."
      ],
      responderIsOwner ? { label: "Projekte ansehen", url: link("/projekte") } : { label: "Projekt ansehen", url: link(`/projekt/${i.project_id}`) }
    ));
  }

  /* ---------- Täglicher Lauf: Erinnerung und Fristablauf ---------- */
  async function runReminders() {
    const t = now();
    const out = [];
    for (const i of await db.listOpenInterests()) {
      const due = V.deadline(i.created_at);
      const hoursLeft = (due - t) / 36e5;
      const responderIsOwner = i.initiator === "berater";
      if (hoursLeft > 0 && hoursLeft <= 30) {
        out.push(await once(`erinnerung:${i.id}`, async () => compose(
          await db.getUserEmail(responderIsOwner ? i.owner_id : i.consultant_id),
          responderIsOwner ? `Erinnerung: Anfrage von ${i.consultant_name} läuft ab` : `Erinnerung: Einladung von ${i.company_name} läuft ab`,
          [
            responderIsOwner
              ? `Die Anfrage von ${i.consultant_name} für „${i.project_title}“ wartet noch auf Ihre Antwort.`
              : `Die Einladung von ${i.company_name} für „${i.project_title}“ wartet noch auf Ihre Antwort.`,
            `Die Frist endet am ${fmt(due)}. Ein kurzes Ja oder Nein hilft der anderen Seite.`
          ],
          { label: "Jetzt antworten", url: link(`/projekt/${i.project_id}`) }
        )));
      } else if (hoursLeft <= 0) {
        out.push(await expiredMail(i));
      }
    }
    return out;
  }

  // Datenbank-Webhook von Supabase: { type, table, record, old_record }
  async function handleWebhook(e) {
    if (!e || !e.table) return [];
    if (e.table === "interests" && e.type === "INSERT") return onInterestInsert(e.record);
    if (e.table === "interests" && e.type === "UPDATE") return onInterestUpdate(e.record, e.old_record);
    if (e.table === "projects" && e.type === "INSERT") return onProjectInsert(e.record);
    return [];
  }

  return { handleWebhook, runReminders, compose };
}
