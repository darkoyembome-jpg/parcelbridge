import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const db=createClient('https://doqvvptsxiaebdhbndap.supabase.co','sb_publishable_-69ko_CXcUSMWhIjX-CnQA_dA5hka0Q');
// Only application strings are translated. Customer content stays untouched.
const germanText=Object.freeze({
  "Request failed. Check your input or refresh to try again.": "Anfrage fehlgeschlagen. Prüfen Sie Ihre Eingaben oder laden Sie die Seite neu.",
  "Ask the store for its ParcelBridge retailer ID and your parcel reference. You can have one open code at a time.": "Fragen Sie den Händler nach seiner ParcelBridge-ID und Ihrer Sendungsreferenz. Sie können jeweils einen aktiven Code haben.",
  "Link a parcel": "Paket verknüpfen",
  "Retailer ID": "Händler-ID",
  "Parcel reference": "Sendungsreferenz",
  "Create 30-minute code": "Code für 30 Minuten erstellen",
  "Parcel approval": "Paketfreigabe",
  "Parcel reference · ": "Sendungsreferenz · ",
  "Check the store and parcel above. Share this code privately with that store only. It can link this parcel once and see delivery requests for it.": "Prüfen Sie Händler und Paket. Geben Sie den Code nur diesem Händler. Er kann das Paket einmal verknüpfen und Ihre Zustellanfragen dazu sehen.",
  "Expires ": "Gültig bis ",
  "Show one-time code": "Einmalcode anzeigen",
  "Copy code": "Code kopieren",
  "Code copied. Share it privately with the verified store.": "Code kopiert. Teilen Sie ihn nur mit dem verifizierten Händler.",
  "This code expired. Clear it to start again.": "Der Code ist abgelaufen. Entfernen Sie ihn, um neu zu beginnen.",
  "Clear expired code": "Abgelaufenen Code entfernen",
  "Cancel code": "Code widerrufen",
  "Code cleared.": "Code entfernt.",
  "Code already used or removed. Check your shipments.": "Code bereits verwendet oder entfernt. Prüfen Sie Ihre Sendungen.",
  "Shipment could not be confirmed. Refresh first, then check the code, retailer and parcel reference.": "Sendung nicht bestätigt. Aktualisieren Sie die Ansicht und prüfen Sie Code, Händler und Sendungsreferenz.",
  "Manual invoice test": "Manueller Rechnungstest",
  "€99 example for a 30-day pilot. No email, money transfer or subscription.": "Beispiel für einen 30-tägigen Pilotversuch für 99 €. Keine E-Mail, Überweisung oder Abo-Buchung.",
  "Test invoices unavailable. Refresh to retry.": "Testrechnungen nicht verfügbar. Bitte aktualisieren.",
  "No change confirmed. Refresh and check the current status.": "Änderung nicht bestätigt. Aktualisieren Sie die Ansicht und prüfen Sie den Status.",
  "New test invoice": "Neue Testrechnung",
  "Verified test retailer": "Verifizierter Testhändler",
  "Choose a store": "Händler auswählen",
  "Draft not confirmed. Refresh to check for an existing test invoice.": "Entwurf nicht bestätigt. Aktualisieren Sie die Ansicht und prüfen Sie vorhandene Testrechnungen.",
  "Create test draft": "Testentwurf erstellen",
  "A verified test retailer is required.": "Ein verifizierter Testhändler ist erforderlich.",
  "No test invoices yet.": "Noch keine Testrechnungen.",
  "Print test copy": "Testkopie drucken",
  "Show in test account": "Im Testkonto anzeigen",
  "Show this sample in the test dashboard for ": "Dieses Beispiel im Testkonto anzeigen für ",
  "? No email will be sent.": "? Es wird keine E-Mail versendet.",
  "Simulate payment": "Zahlung simulieren",
  "Mark the example as paid in the simulation? No money will move.": "Beispiel als bezahlt markieren? Es wird kein Geld überwiesen.",
  "Void test invoice": "Testrechnung stornieren",
  "Void this test record? This closes it permanently.": "Testrechnung endgültig stornieren?",
  "Parcel linked": "Paket verknüpft",
  "Courier assigned": "Zustelldienst zugewiesen",
  "Delivery change requested": "Zustelländerung angefragt",
  "Instruction accepted": "Anweisung angenommen",
  "Instruction declined": "Anweisung abgelehnt",
  "Request withdrawn": "Anfrage zurückgezogen",
  "Locker receipt submitted": "Übergabebeleg eingereicht",
  "Locker receipt confirmed": "Übergabebeleg bestätigt",
  "Locker receipt declined": "Übergabebeleg abgelehnt",
  "Delivery updates": "Zustellmeldungen",
  "Latest status per parcel, request and locker receipt. Checks every minute while this page is visible.": "Aktueller Stand je Paket, Anfrage und Übergabebeleg. Die sichtbare Seite wird jede Minute auf neue Meldungen geprüft.",
  "All updates": "Alle Meldungen",
  "Unread only": "Nur ungelesene",
  "Check now": "Jetzt prüfen",
  "Could not mark this update as read. Its status may have changed.": "Meldung konnte nicht als gelesen markiert werden. Der Status hat sich möglicherweise geändert.",
  "Delivery updates · ": "Zustellmeldungen · ",
  " unread": " ungelesen",
  " total": " insgesamt",
  "You’re caught up.": "Alles gelesen.",
  "No updates yet.": "Noch keine Meldungen.",
  "Read": "Gelesen",
  "Mark read": "Als gelesen markieren",
  "Newer": "Neuere",
  "Older": "Ältere",
  "Delivery updates unavailable": "Zustellmeldungen nicht verfügbar",
  "Use Check now to retry.": "Versuchen Sie es mit „Jetzt prüfen“ erneut.",
  "No data": "Keine Daten",
  "< 1 min": "< 1 Min.",
  " min": " Min.",
  " d ": " T. ",
  " h": " Std.",
  " h ": " Std. ",
  "Delivery changes": "Zustelländerungen",
  "Request month (UTC)": "Anfragemonat (UTC)",
  "YYYY-MM": "JJJJ-MM",
  "Enter a month as YYYY-MM.": "Monat im Format JJJJ-MM eingeben.",
  "Loading delivery changes…": "Zustelländerungen werden geladen …",
  "All requests": "Alle Anfragen",
  "Submitted in ": "Eingereicht im Monat ",
  "No delivery changes requested in this period.": "Keine Zustelländerungen in diesem Zeitraum.",
  "Change requests": "Änderungsanfragen",
  "1 parcel": "1 Paket",
  " parcels": " Pakete",
  "Awaiting a decision": "Entscheidung offen",
  " with a courier · ": " beim Zustelldienst · ",
  " unassigned": " ohne Zuweisung",
  "Acceptance rate": "Annahmequote",
  "No decisions": "Noch keine Entscheidung",
  " accepted · ": " angenommen · ",
  " rejected": " abgelehnt",
  "Median response": "Mittlere Antwortzeit",
  " of ": " von ",
  " decisions timed": " Entscheidungen mit Zeitmessung",
  "Assign a courier under Assigned shipments for ": "Bitte weisen Sie unter „Zugewiesene Sendungen“ einen Zustelldienst zu. Offen sind ",
  " pending request.": " Anfrage.",
  " pending requests.": " Anfragen.",
  "Withdrawn requests · ": "Zurückgezogene Anfragen · ",
  "How these numbers are calculated": "So werden die Kennzahlen berechnet",
  "Requests are grouped by submission month and show their current status. Revisions count as separate requests. Acceptance is the share of accepted requests among courier decisions.": "Die Anfragen sind nach Eingangsmonat gruppiert und zeigen den aktuellen Stand. Änderungen zählen als eigene Anfragen. Die Annahmequote ist der Anteil der Zusagen an allen Entscheidungen des Zustelldienstes.",
  "Response time starts when both the request and the courier assignment exist. The median is the middle response time. Decisions with missing timestamps are excluded. Acceptance does not confirm delivery.": "Die Zeitmessung beginnt, sobald eine Anfrage vorliegt und ein Zustelldienst zugewiesen ist. Angezeigt wird der Median. Entscheidungen ohne Zeitangaben werden ausgelassen. Eine Zusage bestätigt keine Zustellung.",
  "Delivery metrics unavailable. Refresh the workspace to retry.": "Kennzahlen nicht verfügbar. Bitte aktualisieren.",
  "All time": "Gesamter Zeitraum",
  "Locker settlement preview": "Vorschau der Fachabrechnung",
  "Simulated fees for confirmed handoffs only. No payments are due or processed.": "Simulierte Gebühren nur für bestätigte Übergaben. Es werden keine Zahlungen fällig oder ausgeführt.",
  "Confirmation month (UTC)": "Bestätigungsmonat (UTC)",
  "Balanced · €0.00": "Ausgeglichen · 0,00 €",
  "Net to receive · ": "Guthaben · ",
  "Net to pay · ": "Zu zahlen · ",
  "Loading statement…": "Abrechnung wird geladen …",
  "No confirmed locker handoffs for this period.": "Keine bestätigten Übergaben in diesem Zeitraum.",
  "Earned as host · ": "Als Betreiber verdient · ",
  "Owed as sender · ": "Als Absender geschuldet · ",
  "Confirmed handoffs · ": "Bestätigte Übergaben · ",
  "By partner": "Nach Partner",
  "Partner ID · ": "Partner-ID · ",
  "Earned ": "Verdient ",
  " · Owed ": " · Geschuldet ",
  " · Confirmed ": " · Bestätigt ",
  "Statement unavailable. Refresh the workspace to retry.": "Abrechnung nicht verfügbar. Bitte aktualisieren.",
  "Partner locker receipts": "Belege für Partnerstationen",
  "Test records only. No locker is booked and no money moves.": "Nur Testdaten. Kein Fach wird gebucht und kein Geld überwiesen.",
  "Your courier ID · ": "Ihre Zustelldienst-ID · ",
  "Give this ID to a partner who needs you to confirm a test handoff.": "Teilen Sie diese ID mit Ihrem Partner, damit Sie eine Testübergabe bestätigen können.",
  "Record a test handoff": "Testübergabe erfassen",
  "Eligible shipment": "Verfügbare Sendung",
  "Choose a shipment": "Sendung auswählen",
  "Partner courier ID": "ID des Partnerdienstes",
  "Enter the ID of a different verified courier.": "Geben Sie die ID eines anderen verifizierten Zustelldienstes ein.",
  "Send a test receipt for ": "Testbeleg für ",
  " to courier ": " senden an Zustelldienst ",
  "Receipt could not be verified. Refresh, then check the partner ID and latest permission.": "Beleg nicht bestätigt. Aktualisieren Sie die Ansicht und prüfen Sie Partner-ID und Freigabe.",
  "Send test receipt": "Testbeleg senden",
  "New receipts require an accepted instruction with partner locker permission and no active receipt.": "Für einen neuen Beleg brauchen Sie eine angenommene Anweisung mit Freigabe für eine Partnerstation. Es darf kein aktiver Beleg vorliegen.",
  "No locker receipts yet.": "Noch keine Übergabebelege.",
  "From ": "Von ",
  "To ": "An ",
  "Receipt ID · ": "Beleg-ID · ",
  "Shipment · ": "Sendung · ",
  "Submitted ": "Eingereicht am ",
  "Decision recorded ": "Entscheidung erfasst am ",
  "Simulated service fee · €": "Simulierte Servicegebühr · ",
  "Check the receipt ID with the sending courier before confirming.": "Gleichen Sie die Beleg-ID vor der Bestätigung mit dem Absender ab.",
  "Confirm receipt": "Beleg bestätigen",
  "Decline receipt": "Beleg ablehnen",
  " from ": " von ",
  "? This decision is final.": "? Diese Entscheidung ist endgültig.",
  "Could not record this decision. Check that the latest request still permits a partner locker.": "Entscheidung nicht gespeichert. Prüfen Sie die Freigabe für die Partnerstation in der neuesten Anfrage.",
  "Receipt ": "Beleg ",
  "No change. Check the latest receipt status.": "Keine Änderung. Prüfen Sie den aktuellen Belegstatus.",
  "Pickup unavailable": "Abholung nicht möglich",
  "Outside service area": "Außerhalb des Liefergebiets",
  "Too late to change delivery": "Zu spät für eine Änderung",
  "More detail needed": "Weitere Angaben erforderlich",
  "Other": "Sonstiges",
  "Unable to load your dashboard": "Übersicht konnte nicht geladen werden",
  "No businesses registered yet.": "Noch keine Unternehmen registriert.",
  "Assign unassigned shipment": "Offene Sendung zuweisen",
  "Shipment": "Sendung",
  "Courier": "Zustelldienst",
  "Shipment was not assigned. Refresh and retry.": "Zuweisung fehlgeschlagen. Bitte aktualisieren und erneut versuchen.",
  "Verified": "Verifiziert",
  "Pending": "Ausstehend",
  "Remove from retailer directory": "Aus dem Händlerverzeichnis entfernen",
  "List for retailer assignment": "Für Händler zur Auswahl stellen",
  "Directory updated.": "Verzeichnis aktualisiert.",
  "No change. Check the latest listing.": "Keine Änderung. Prüfen Sie den Eintrag.",
  "Verify business": "Unternehmen verifizieren",
  "Business verified.": "Unternehmen verifiziert.",
  "Verification denied.": "Verifizierung abgelehnt.",
  "Recipient dashboard": "Meine Pakete",
  "Retailer dashboard": "Händlerübersicht",
  "Courier dashboard": "Zustellübersicht",
  "Business verification pending": "Unternehmensprüfung ausstehend",
  "Signed in": "Angemeldet",
  " · Account ID: ": " · Konto-ID · ",
  "Shipment access requires a verified business membership.": "Für den Zugriff auf Sendungen ist eine verifizierte Unternehmenszugehörigkeit erforderlich.",
  "Locker receipts are unavailable. Refresh to retry.": "Übergabebelege nicht verfügbar. Bitte aktualisieren.",
  "Your retailer ID · ": "Ihre Händler-ID · ",
  "Give this ID and the exact parcel reference to the recipient. Ask them to create a one-time code in their dashboard.": "Geben Sie dem Empfänger diese ID und die genaue Sendungsreferenz. Bitten Sie ihn, in der Paketübersicht einen Einmalcode zu erstellen.",
  "Create shipment": "Sendung erstellen",
  "One-time parcel code": "Einmalcode für das Paket",
  "Assign later": "Später zuweisen",
  "No couriers listed yet. You can assign one later.": "Noch keine Zustelldienste verfügbar. Eine spätere Zuweisung ist möglich.",
  "No shipments assigned yet.": "Noch keine Sendungen zugewiesen.",
  "Awaiting courier assignment": "Noch kein Zustelldienst zugewiesen",
  "Assign courier": "Zustelldienst zuweisen",
  "Choose a courier": "Zustelldienst auswählen",
  "Assign a courier to review this request.": "Weisen Sie einen Zustelldienst zur Prüfung dieser Anfrage zu.",
  "Waiting for the store to assign a courier.": "Der Händler muss noch einen Zustelldienst zuweisen.",
  "Review this request under Delivery requests.": "Prüfen Sie die Anfrage unter „Zustellanfragen“.",
  "Waiting for the courier to respond.": "Antwort des Zustelldienstes ausstehend.",
  "The courier accepted the instruction. Delivery is still unconfirmed.": "Der Zustelldienst hat die Anweisung angenommen. Die Zustellung ist noch nicht bestätigt.",
  "The courier declined the instruction.": "Der Zustelldienst hat die Anweisung abgelehnt.",
  "The recipient withdrew this request.": "Der Empfänger hat die Anfrage zurückgezogen.",
  "Latest request · ": "Letzte Anfrage · ",
  "Refresh to see the latest decision.": "Aktualisieren Sie die Ansicht für die neueste Entscheidung.",
  "You can withdraw this under Delivery requests.": "Unter „Zustellanfragen“ können Sie die Anfrage zurückziehen.",
  "Delivery instruction": "Zustellanweisung",
  "Use saved preferences": "Gespeicherte Wünsche übernehmen",
  "Replace your draft with your saved preferences?": "Entwurf durch Ihre gespeicherten Wünsche ersetzen?",
  "Review before sending. The store and assigned courier can read this instruction. Leave out passwords and access codes.": "Prüfen Sie den Text vor dem Senden. Händler und Zustelldienst können ihn lesen. Geben Sie keine Passwörter oder Zugangscodes ein.",
  "Allow the courier to use a verified partner locker for this request. The partner sees a receipt without your delivery instructions.": "Für diese Anfrage eine verifizierte Partnerstation erlauben. Der Partner erhält nur einen Beleg ohne Ihre Zustellanweisung.",
  "Submit request": "Anfrage senden",
  "Enter delivery instructions.": "Geben Sie eine Zustellanweisung ein.",
  "There is already a pending request. Review it under Delivery requests.": "Es gibt bereits eine offene Anfrage. Prüfen Sie sie unter „Zustellanfragen“.",
  "Request submitted.": "Anfrage eingereicht.",
  "No delivery requests yet.": "Noch keine Zustellanfragen.",
  "Partner locker allowed": "Partnerstation erlaubt",
  "Partner locker not authorised": "Partnerstation nicht erlaubt",
  "Request ": "Anfrage ",
  "No change. Check the latest request status.": "Keine Änderung. Prüfen Sie den aktuellen Status.",
  "Withdraw request": "Anfrage zurückziehen",
  "Withdraw this pending delivery request?": "Diese offene Zustellanfrage zurückziehen?",
  "Accept": "Annehmen",
  "Reason for rejection (optional)": "Ablehnungsgrund (optional)",
  "No reason selected": "Kein Grund ausgewählt",
  "Reject": "Ablehnen",
  "Two-factor authentication active.": "Zwei-Faktor-Authentifizierung aktiv.",
  "Administrator security": "Kontosicherheit",
  "Set up or verify authenticator": "Authenticator einrichten oder bestätigen",
  "Add this setup key manually in your authenticator app. Keep it private.": "Geben Sie diesen privaten Schlüssel in Ihrer Authenticator-App ein. Geben Sie ihn nicht weiter.",
  "Six-digit authenticator code": "Sechsstelliger Bestätigungscode",
  "Verify code": "Code prüfen",
  "Two-factor verification completed.": "Zwei-Faktor-Prüfung abgeschlossen.",
  "Save": "Speichern",
  "Saved.": "Gespeichert.",
  "Register business": "Unternehmen registrieren",
  "Business name": "Unternehmensname",
  "Business type": "Art des Unternehmens",
  "Retailer": "Händler",
  "Assign existing account": "Bestehendes Konto zuweisen",
  "Business": "Unternehmen",
  "Account UUID": "Konto-UUID",
  "Create assigned shipment": "Sendung mit Zuweisung erstellen",
  "Not assigned": "Nicht zugewiesen",
  "Your workspace": "Ihr Arbeitsbereich",
  "Check your email to confirm your account.": "Prüfen Sie Ihre E-Mails, um das Konto zu bestätigen.",
  "Signed in.": "Angemeldet.",
  "Preferences saved.": "Wünsche gespeichert.",
  "Signed out.": "Abgemeldet.",
  "Email service temporarily unavailable. Please try again later.": "E-Mail-Dienst vorübergehend nicht verfügbar. Versuchen Sie es später erneut.",
  "If the address is eligible, an email will arrive shortly. Check your inbox and spam folder.": "Falls die Adresse berechtigt ist, erhalten Sie in Kürze eine E-Mail. Prüfen Sie auch den Spamordner.",
  "Open a valid recovery email first.": "Öffnen Sie zuerst eine gültige E-Mail zum Zurücksetzen.",
  "Passwords do not match.": "Die Passwörter stimmen nicht überein.",
  "Password updated. Please sign in again.": "Passwort aktualisiert. Bitte erneut anmelden.",
  "Sign out": "Abmelden",
  "Development preview · Use test information only. No live carrier connections.": "Testumgebung · Nur Testdaten verwenden. Keine Verbindung zu echten Zustelldiensten.",
  "NEUTRAL DELIVERY COORDINATION": "UNABHÄNGIGE ZUSTELLKOORDINATION",
  "Delivery preferences.": "Ihre Zustellwünsche.",
  "Connected networks.": "Vernetzte Dienste.",
  "One workspace for recipients, retailers and delivery partners to coordinate authorised delivery changes.": "Empfänger, Händler und Zustelldienste stimmen freigegebene Änderungen an einem Ort ab.",
  "Access your account": "Zum Konto",
  "Recipients": "Empfänger",
  "Manage your preferences and request changes to assigned parcels.": "Verwalten Sie Ihre Wünsche und beantragen Sie Änderungen für Ihre Pakete.",
  "Retailers": "Händler",
  "Review shipments and delivery requests for your verified business.": "Prüfen Sie Sendungen und Zustellanfragen Ihres verifizierten Unternehmens.",
  "Couriers": "Zustelldienste",
  "Review and respond to requests for assigned shipments.": "Prüfen und beantworten Sie Anfragen zu Ihren Sendungen.",
  "Account access": "Kontozugang",
  "Email": "E-Mail-Adresse",
  "Password": "Passwort",
  "Sign in": "Anmelden",
  "Create test account": "Testkonto erstellen",
  "Forgot password?": "Passwort vergessen?",
  "Resend confirmation": "Bestätigung erneut senden",
  "Business access requires administrator approval. Creating an account does not grant courier or retailer permissions.": "Geschäftszugänge benötigen eine Freigabe. Die Registrierung allein gewährt keine Händler- oder Zustellrechte.",
  "Choose a new password": "Neues Passwort wählen",
  "New password": "Neues Passwort",
  "Confirm password": "Passwort bestätigen",
  "Update password": "Passwort aktualisieren",
  "Founder administration": "Plattformverwaltung",
  "Business verification requires multi-factor authentication.": "Für die Unternehmensprüfung ist eine Zwei-Faktor-Authentifizierung erforderlich.",
  "Organizations": "Unternehmen",
  "Refresh": "Aktualisieren",
  "Recipient profile": "Empfängerprofil",
  "Display name": "Anzeigename",
  "Delivery preferences": "Zustellwünsche",
  "Preferred language": "Bevorzugte Sprache",
  "Save preferences": "Wünsche speichern",
  "Assigned shipments": "Zugewiesene Sendungen",
  "Delivery requests": "Zustellanfragen",
  "Business access": "Geschäftszugang",
  "Refresh workspace": "Arbeitsbereich aktualisieren",
  "ParcelBridge · Development environment · Privacy and security testing pending": "ParcelBridge · Testumgebung · Datenschutz- und Sicherheitsprüfung noch nicht abgeschlossen",
  "pending": "ausstehend",
  "accepted": "angenommen",
  "rejected": "abgelehnt",
  "withdrawn": "zurückgezogen",
  "confirmed": "bestätigt",
  "declined": "abgelehnt",
  "retailer": "Händler",
  "courier": "Zustelldienst"
});
let isGerman=false;
try{isGerman=window.localStorage?.getItem('pb-language')==='de'}catch{}
function ui(key){return isGerman&&Object.hasOwn(germanText,key)?germanText[key]:key}
function formatFee(cents){
  return isGerman?(cents/100).toFixed(2).replace('.',',')+' €':'€'+(cents/100).toFixed(2);
}
if(document.body){
  if(isGerman){
    document.documentElement.lang='de';
    document.title='ParcelBridge | Zustellkoordination';
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()){
      const item=walker.currentNode;
      item.nodeValue=ui(item.nodeValue);
    }
  }
  const switcher=document.getElementById('switchLanguage');
  switcher.textContent=isGerman?'English':'Deutsch';
  switcher.onclick=()=>{
    if(!confirm(isGerman?'Auf Englisch wechseln? Nicht gespeicherte Eingaben gehen verloren.':'Switch to German? Unsaved edits will be lost.'))return;
    try{
      window.localStorage.setItem('pb-language',isGerman?'en':'de');
      location.reload();
    }catch{
      document.getElementById('message').textContent=isGerman?'Sprache konnte nicht gespeichert werden.':'Could not save your language selection.';
    }
  };
}
const $=id=>document.getElementById(id), msg=t=>$('message').textContent=t;let user=null, generation=0, recovering=false;const redirectTo=location.origin+location.pathname;
function node(tag,text,parent){const e=document.createElement(tag);e.textContent=text;parent.append(e);return e}
function check(r){if(r.error)throw r.error;return r.data}
async function action(fn){try{await fn()}catch(e){msg(ui('Request failed. Check your input or refresh to try again.'))}}
function button(parent,text,fn){const b=node('button',text,parent);b.type='button';b.onclick=()=>action(async()=>{b.disabled=true;try{await fn()}finally{b.disabled=false}});return b}
function showApproval(approval,stale){
  const panel=$('approval');
  panel.replaceChildren();
  if(!approval){
    node('p',ui('Ask the store for its ParcelBridge retailer ID and your parcel reference. You can have one open code at a time.'),panel);
    entryForm(panel,ui('Link a parcel'),[
      ['retailer_id',ui('Retailer ID')],['reference',ui('Parcel reference')]
    ],async d=>{
      if(stale())throw Error();
      check(await db.from('parcel_approvals').insert({
        retailer_id:d.retailer_id.trim(),reference:d.reference.trim()
      }));
    },ui('Create 30-minute code'));
    return;
  }
  node('h2',ui('Parcel approval'),panel);
  node('strong',approval.retailer_name,panel);
  node('p',ui('Parcel reference · ')+approval.reference,panel);
  const expired=()=>Date.parse(approval.expires_at)<=Date.now();
  if(!expired()){
    node('p',ui('Check the store and parcel above. Share this code privately with that store only. It can link this parcel once and see delivery requests for it.'),panel);
    node('p',ui('Expires ')+new Date(approval.expires_at).toLocaleString(isGerman?'de-DE':'en-GB'),panel);
    const output=node('div','',panel);
    const reveal=button(panel,ui('Show one-time code'),async()=>{
      if(stale()||expired()){await load();return}
      output.replaceChildren();
      node('code',approval.code,output);
      reveal.hidden=true;
      if(globalThis.navigator?.clipboard?.writeText){
        button(output,ui('Copy code'),async()=>{
          if(stale()||expired()){await load();return}
          await navigator.clipboard.writeText(approval.code);
          if(!stale())msg(ui('Code copied. Share it privately with the verified store.'));
        });
      }
    });
  }else node('p',ui('This code expired. Clear it to start again.'),panel);
  button(panel,expired()?ui('Clear expired code'):ui('Cancel code'),async()=>{
    if(stale())return;
    const rows=check(await db.from('parcel_approvals').delete().eq('expires_at',approval.expires_at).select('expires_at'));
    if(stale())return;
    msg(rows.length?ui('Code cleared.'):ui('Code already used or removed. Check your shipments.'));
    await load();
  });
}

async function createShipment(d){
  const result=await db.from('shipments').insert({
    link_code:d.link_code.trim(),retailer_id:d.retailer_id,reference:d.reference.trim(),
    courier_id:d.courier_id==='none'?null:d.courier_id
  });
  if(result.error){
    msg(ui('Shipment could not be confirmed. Refresh first, then check the code, retailer and parcel reference.'));
    return false;
  }
  return true;
}

const testStates={
  draft:['Draft','Entwurf'],shared_test:['Shared in test account','Im Testkonto sichtbar'],
  paid_test:['Payment simulated','Zahlung simuliert'],void_test:['Voided','Storniert']
};
function drawTestInvoice(parent,row,german=false){
  const tr=(en,de)=>german?de:en;
  const stamp=new Date(row.starts_on+'T12:00:00Z');
  const date=d=>d.toLocaleDateString(german?'de-DE':'en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'});
  const start=date(stamp);
  stamp.setUTCDate(stamp.getUTCDate()+29);
  const end=date(stamp);
  const card=node('article','',parent);
  card.className='invoice-paper';
  node('strong','ParcelBridge',card);
  node('h3',tr('Test invoice','Testrechnung'),card);
  node('p',tr('SIMULATION ONLY · NO PAYMENT DUE','NUR ZUR SIMULATION · KEINE ZAHLUNG FÄLLIG'),card).className='test-only';
  node('small','TEST-'+row.id,card);
  node('p',tr('Retailer · ','Händler · ')+row.retailer_name,card);
  node('p',tr('Status · ','Status · ')+testStates[row.status][german?1:0],card);
  node('p',tr('Pilot access · 30 days','Pilotzugang · 30 Tage'),card);
  node('small',start+' – '+end,card);
  const money=n=>new Intl.NumberFormat(german?'de-DE':'en-IE',{style:'currency',currency:'EUR'}).format(n/100);
  node('p',tr('Example price · ','Beispielpreis · ')+money(row.amount_cents),card);
  node('strong',tr('Amount due · ','Zahlbetrag · ')+money(0),card);
  node('small',tr('For testing only. No payment or tax document is issued.','Nur für Tests. Kein Zahlungsbeleg und keine steuerliche Rechnung.'),card);
  return card;
}
function printTestInvoice(row,german){
  const out=$('printInvoice');
  out.replaceChildren();
  drawTestInvoice(out,row,german);
  document.body.classList.add('invoice-print');
  try{window.print()}finally{
    document.body.classList.remove('invoice-print');
    out.replaceChildren();
  }
}
async function renderBilling({admin=false,orgs,stale}){
  const panel=$(admin?'adminBilling':'storeBilling');
  panel.replaceChildren();
  node('h2',ui('Manual invoice test'),panel);
  node('p',ui('€99 example for a 30-day pilot. No email, money transfer or subscription.'),panel);
  const info=node('p','',panel);
  info.setAttribute('role','status');
  let rows;
  try{
    let q=db.from('pilot_invoice_tests').select('id,retailer_id,retailer_name,amount_cents,starts_on,status,shared_at,created_at')
      .order('created_at',{ascending:false});
    if(!admin)q=q.eq('retailer_id',orgs[0].id);
    rows=check(await q);
    if(stale())return;
    if(!Array.isArray(rows)||rows.some(r=>!Object.hasOwn(testStates,r.status)||r.amount_cents!==9900||
      (!admin&&(r.retailer_id!==orgs[0].id||!r.shared_at||r.status==='draft'))))throw Error();
  }catch{
    if(!stale())info.textContent=ui('Test invoices unavailable. Refresh to retry.');
    return;
  }
  async function change(row,status,question){
    if(!admin||stale()||!confirm(question))return;
    const result=await db.from('pilot_invoice_tests').update({status})
      .eq('id',row.id).eq('status',row.status).select('id');
    if(stale())return;
    if(result.error||result.data?.length!==1){
      info.textContent=ui('No change confirmed. Refresh and check the current status.');
      return;
    }
    await load();
  }
  if(admin){
    const open=new Set(rows.filter(r=>['draft','shared_test'].includes(r.status)).map(r=>r.retailer_id));
    const choices=orgs.filter(o=>o.kind==='retailer'&&o.verified&&!open.has(o.id));
    if(choices.length){
      entryForm(panel,ui('New test invoice'),[['retailer_id',ui('Verified test retailer'),
        [['',ui('Choose a store')],...choices.map(o=>[o.id,o.name+' · '+o.id.slice(0,8)])]]],async d=>{
        if(stale()||!choices.some(o=>o.id===d.retailer_id))return false;
        const result=await db.from('pilot_invoice_tests').insert({retailer_id:d.retailer_id});
        if(result.error){
          info.textContent=ui('Draft not confirmed. Refresh to check for an existing test invoice.');
          return false;
        }
      },ui('Create test draft'));
    }else if(!rows.length)node('p',ui('A verified test retailer is required.'),panel);
  }
  if(!rows.length)node('p',ui('No test invoices yet.'),panel);
  for(const row of rows){
    const preview=node('div','',panel);
    let german=isGerman;
    const render=()=>{preview.replaceChildren();drawTestInvoice(preview,row,german)};
    render();
    const actions=node('div','',panel);
    actions.className='actions';
    const lang=button(actions,german?'English':'Deutsch',async()=>{
      german=!german;
      lang.textContent=german?'English':'Deutsch';
      render();
    });
    lang.className='secondary';
    button(actions,ui('Print test copy'),async()=>{if(!stale())printTestInvoice(row,german)}).className='secondary';
    if(!admin)continue;
    if(row.status==='draft')button(actions,ui('Show in test account'),()=>change(row,'shared_test',
      ui('Show this sample in the test dashboard for ')+row.retailer_name+ui('? No email will be sent.')));
    if(row.status==='shared_test')button(actions,ui('Simulate payment'),()=>change(row,'paid_test',
      ui('Mark the example as paid in the simulation? No money will move.')));
    if(row.status==='draft'||row.status==='shared_test')button(actions,ui('Void test invoice'),()=>change(row,'void_test',
      ui('Void this test record? This closes it permanently.'))).className='secondary';
  }
}

const updateNames={
  linked:ui('Parcel linked'),assigned:ui('Courier assigned'),
  request_pending:ui('Delivery change requested'),request_accepted:ui('Instruction accepted'),
  request_rejected:ui('Instruction declined'),request_withdrawn:ui('Request withdrawn'),
  receipt_pending:ui('Locker receipt submitted'),receipt_confirmed:ui('Locker receipt confirmed'),
  receipt_declined:ui('Locker receipt declined')
};
let stopInbox=()=>{};
function renderInbox(viewer,stale){
  const panel=$('inbox');
  const box=node('details','',panel);
  const title=node('summary',ui('Delivery updates'),box);
  title.setAttribute('aria-live','polite');
  node('small',ui('Latest status per parcel, request and locker receipt. Checks every minute while this page is visible.'),box);
  const controls=node('div','',box);
  controls.className='actions';
  const list=node('div','',box);
  const pages=node('div','',box);
  pages.className='actions';
  let unread=true,page=0,stamp=0,closed=false,busy=false,last='';
  const size=5;
  const stopped=()=>closed||stale();
  const toggle=button(controls,ui('All updates'),async()=>{
    unread=!unread;
    page=0;
    toggle.textContent=unread?ui('All updates'):ui('Unread only');
    await refresh();
  });
  button(controls,ui('Check now'),()=>refresh()).className='secondary';
  async function mark(row){
    if(stopped())return;
    const result=await db.from('notification_reads').insert({user_id:viewer,event_key:row.event_key});
    if(stopped())return;
    if(result.error&&result.error.code!=='23505'){
      msg(ui('Could not mark this update as read. Its status may have changed.'));
    }
    await refresh();
  }
  async function refresh(){
    if(stopped())return;
    const seq=++stamp;
    busy=true;
    try{
      let query=db.from('notification_inbox')
        .select('viewer_id,event_key,kind,label,occurred_at,is_read',{count:'exact'}).eq('viewer_id',viewer);
      if(unread)query=query.eq('is_read',false);
      const response=await query.order('occurred_at',{ascending:false}).order('event_key')
        .range(page*size,(page+1)*size-1);
      if(stopped()||seq!==stamp)return;
      if(page>0&&(response.error?.code==='PGRST103'||response.data?.length===0)){
        page=0;
        return refresh();
      }
      const rows=check(response),count=response.count;
      if(!Array.isArray(rows)||!Number.isSafeInteger(count)||count<rows.length||
        rows.some(r=>r.viewer_id!==viewer||!Object.hasOwn(updateNames,r.kind)||
          typeof r.event_key!=='string'||typeof r.is_read!=='boolean'||(unread&&r.is_read)))throw Error();
      const signature=JSON.stringify([unread,page,count,rows]);
      if(last===signature)return;
      last=signature;
      title.textContent=ui('Delivery updates · ')+count+(unread?ui(' unread'):ui(' total'));
      list.replaceChildren();
      pages.replaceChildren();
      if(!count)node('p',unread?ui('You’re caught up.'):ui('No updates yet.'),list);
      for(const row of rows){
        const item=node('article','',list);
        node('strong',updateNames[row.kind],item);
        node('p',row.label,item);
        node('small',new Date(row.occurred_at).toLocaleString(isGerman?'de-DE':'en-GB'),item);
        if(row.is_read)node('small',ui('Read'),item);
        else button(item,ui('Mark read'),()=>mark(row)).className='secondary';
      }
      if(page>0)button(pages,ui('Newer'),()=>{page--;return refresh()});
      if((page+1)*size<count)button(pages,ui('Older'),()=>{page++;return refresh()});
    }catch{
      if(stopped()||seq!==stamp)return;
      last='';
      title.textContent=ui('Delivery updates unavailable');
      list.replaceChildren();
      pages.replaceChildren();
      node('p',ui('Use Check now to retry.'),list);
    }finally{if(seq===stamp)busy=false}
  }
  const poll=()=>{if(!document.hidden&&!busy&&!stopped())void refresh()};
  const timer=window.setInterval?.(poll,60000);
  document.addEventListener?.('visibilitychange',poll);
  stopInbox=()=>{
    closed=true;
    window.clearInterval?.(timer);
    document.removeEventListener?.('visibilitychange',poll);
    panel.replaceChildren();
  };
  void refresh();
}

function responseTime(seconds){
  if(seconds===null)return ui('No data');
  if(seconds<60)return ui('< 1 min');
  const minutes=Math.round(seconds/60);
  if(minutes<60)return minutes+ui(' min');
  const hours=Math.floor(minutes/60);
  if(hours>=24)return Math.floor(hours/24)+ui(' d ')+hours%24+ui(' h');
  return hours+ui(' h ')+minutes%60+ui(' min');
}

function renderMetrics(org,stale){
  const panel=$('metrics');
  node('h2',ui('Delivery changes'),panel);
  const controls=node('div','',panel);
  controls.className='actions';
  const month=node('input','',node('label',ui('Request month (UTC)'),controls));
  month.type='month';
  month.placeholder=ui('YYYY-MM');
  const result=node('div','',panel);
  result.setAttribute('aria-live','polite');
  let version=0;
  async function display(period){
    const stamp=++version;
    if(stale())return;
    result.replaceChildren();
    if(period!=='all'&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(period)){
      node('p',ui('Enter a month as YYYY-MM.'),result);
      return;
    }
    node('p',ui('Loading delivery changes…'),result);
    try{
      const data=check(await db.from('retailer_request_metrics').select(
        'retailer_id,period_key,total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed,median_seconds'
      ).eq('retailer_id',org.id).eq('period_key',period).maybeSingle());
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('h3',period==='all'?ui('All requests'):ui('Submitted in ')+period+' · UTC',result);
      if(data===null){
        node('p',ui('No delivery changes requested in this period.'),result);
        return;
      }
      const {total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed,median_seconds}=data;
      const valid=v=>Number.isSafeInteger(v)&&v>=0;
      const decisions=accepted+rejected;
      if(data.retailer_id!==org.id||data.period_key!==period||
        ![total,parcels,pending,unassigned,withdrawn,accepted,rejected,timed].every(valid)||
        !parcels||parcels>total||unassigned>pending||pending+withdrawn+decisions!==total||
        timed>decisions||(timed?!valid(median_seconds):median_seconds!==null))throw Error();
      const grid=node('div','',result);
      grid.className='metric-grid';
      function tile(label,value,detail){
        const box=node('div','',grid);
        node('span',label,box);
        node('strong',String(value),box);
        node('small',detail,box);
      }
      tile(ui('Change requests'),total,parcels===1?ui('1 parcel'):parcels+ui(' parcels'));
      tile(ui('Awaiting a decision'),pending,(pending-unassigned)+ui(' with a courier · ')+unassigned+ui(' unassigned'));
      tile(ui('Acceptance rate'),decisions?(accepted*100/decisions).toFixed(1).replace('.',isGerman?',':'.')+'%':ui('No decisions'),
        accepted+ui(' accepted · ')+rejected+ui(' rejected'));
      tile(ui('Median response'),responseTime(median_seconds),timed+ui(' of ')+decisions+ui(' decisions timed'));
      if(unassigned){
        const alert=node('p',ui('Assign a courier under Assigned shipments for ')+unassigned+
          (unassigned===1?ui(' pending request.'):ui(' pending requests.')),result);
        alert.className='notice';
      }
      node('p',ui('Withdrawn requests · ')+withdrawn,result);
      const details=node('details','',result);
      node('summary',ui('How these numbers are calculated'),details);
      node('p',ui('Requests are grouped by submission month and show their current status. Revisions count as separate requests. Acceptance is the share of accepted requests among courier decisions.'),details);
      node('p',ui('Response time starts when both the request and the courier assignment exist. The median is the middle response time. Decisions with missing timestamps are excluded. Acceptance does not confirm delivery.'),details);
    }catch{
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('p',ui('Delivery metrics unavailable. Refresh the workspace to retry.'),result);
    }
  }
  month.onchange=()=>display(month.value||'all');
  button(controls,ui('All time'),()=>{month.value='';return display('all')}).className='secondary';
  return display('all');
}

function renderStatement(org,stale){
  const panel=$('statement');
  node('h2',ui('Locker settlement preview'),panel);
  node('p',ui('Simulated fees for confirmed handoffs only. No payments are due or processed.'),panel);
  const controls=node('div','',panel);
  controls.className='actions';
  const label=node('label',ui('Confirmation month (UTC)'),controls);
  const month=node('input','',label);
  month.type='month';
  month.placeholder=ui('YYYY-MM');
  const result=node('div','',panel);
  result.setAttribute('aria-live','polite');
  let version=0;
  const money=formatFee;
  const balance=(earned,owed)=>earned===owed?ui('Balanced · €0.00'):
    earned>owed?ui('Net to receive · ')+money(earned-owed):ui('Net to pay · ')+money(owed-earned);
  async function display(period){
    const stamp=++version;
    if(stale())return;
    result.replaceChildren();
    node('p',ui('Loading statement…'),result);
    try{
      const data=check(await db.from('locker_statements').select('courier_id,period_key,partners')
        .eq('courier_id',org.id).eq('period_key',period).maybeSingle());
      if(stale()||stamp!==version)return;
      if(data!==null&&(data.courier_id!==org.id||data.period_key!==period||!Array.isArray(data.partners)))throw Error();
      const partners=data?.partners||[];
      let earned=0,owed=0,count=0;
      const seen=new Set();
      for(const row of partners){
        if(!row.id||row.id===org.id||seen.has(row.id)||typeof row.name!=='string'||
            ![row.earned,row.owed,row.confirmed].every(v=>Number.isSafeInteger(v)&&v>=0)||!row.confirmed)throw Error();
        seen.add(row.id);
        earned+=row.earned;owed+=row.owed;count+=row.confirmed;
      }
      if(![earned,owed,count].every(Number.isSafeInteger))throw Error();
      result.replaceChildren();
      node('h3',period==='all'?ui('All time'):period+' · UTC',result);
      if(!count){
        node('p',ui('No confirmed locker handoffs for this period.'),result);
        return;
      }
      const totals=node('div','',result);
      totals.className='statement-totals';
      node('strong',balance(earned,owed),totals);
      node('p',ui('Earned as host · ')+money(earned),totals);
      node('p',ui('Owed as sender · ')+money(owed),totals);
      node('small',ui('Confirmed handoffs · ')+count,totals);
      node('h3',ui('By partner'),result);
      for(const row of partners){
        const item=node('article','',result);
        node('strong',row.name,item);
        node('small',ui('Partner ID · ')+row.id,item);
        node('p',balance(row.earned,row.owed),item);
        node('small',ui('Earned ')+money(row.earned)+ui(' · Owed ')+money(row.owed)+ui(' · Confirmed ')+row.confirmed,item);
      }
    }catch{
      if(stale()||stamp!==version)return;
      result.replaceChildren();
      node('p',ui('Statement unavailable. Refresh the workspace to retry.'),result);
    }
  }
  month.onchange=()=>{
    if(!month.value)return display('all');
    if(/^\d{4}-(0[1-9]|1[0-2])$/.test(month.value))return display(month.value);
    version++;
    result.replaceChildren();
    node('p',ui('Enter a month as YYYY-MM.'),result);
  };
  button(controls,ui('All time'),()=>{month.value='';return display('all')}).className='secondary';
  return display('all');
}

function renderLockers(org,receipts,shipments,latest,stale){
  const panel=$('lockers');
  node('h2',ui('Partner locker receipts'),panel);
  node('p',ui('Test records only. No locker is booked and no money moves.'),panel);
  node('p',ui('Your courier ID · ')+org.id,panel);
  node('p',ui('Give this ID to a partner who needs you to confirm a test handoff.'),panel);
  const own=receipts.filter(r=>r.host_id===org.id||r.sender_id===org.id);
  const active=new Set(own.filter(r=>r.status!=='declined').map(r=>r.shipment_id));
  const eligible=[...shipments.values()].filter(s=>{
    const d=latest.get(s.id);
    return s.courier_id===org.id && d?.status==='accepted' &&
      d.allow_partner_locker===true && !active.has(s.id);
  });
  if(eligible.length){
    entryForm(panel,ui('Record a test handoff'),[
      ['shipment_id',ui('Eligible shipment'),[['',ui('Choose a shipment')],...eligible.map(s=>[s.id,s.reference])]],
      ['host_id',ui('Partner courier ID')]
    ],async d=>{
      const host=d.host_id.trim().toLowerCase();
      if(stale())return false;
      if(host===org.id||!host){
        msg(ui('Enter the ID of a different verified courier.'));
        return false;
      }
      const shipment=eligible.find(s=>s.id===d.shipment_id);
      if(!shipment)return false;
      if(!confirm(ui('Send a test receipt for ')+shipment.reference+ui(' to courier ')+host+'?'))return false;
      const response=await db.from('locker_receipts').insert({
        shipment_id:shipment.id,request_id:latest.get(shipment.id).id,sender_id:org.id,host_id:host
      });
      if(stale())return false;
      if(response.error){
        msg(ui('Receipt could not be verified. Refresh, then check the partner ID and latest permission.'));
        return false;
      }
    },ui('Send test receipt'));
  }else{
    node('p',ui('New receipts require an accepted instruction with partner locker permission and no active receipt.'),panel);
  }
  if(!own.length)node('p',ui('No locker receipts yet.'),panel);
  for(const r of own){
    const host=r.host_id===org.id;
    const a=node('article','',panel);
    node('strong',(host?ui('From ')+r.sender_name:ui('To ')+r.host_name)+' · '+ui(r.status),a);
    node('p',ui('Receipt ID · ')+r.id,a);
    if(!host&&shipments.has(r.shipment_id))node('p',ui('Shipment · ')+shipments.get(r.shipment_id).reference,a);
    node('small',ui('Submitted ')+new Date(r.created_at).toLocaleString(isGerman?'de-DE':'en-GB'),a);
    if(r.decided_at)node('small',ui('Decision recorded ')+new Date(r.decided_at).toLocaleString(isGerman?'de-DE':'en-GB'),a);
    if(r.status==='confirmed'&&Number.isInteger(r.fee_cents)){
      node('p',(isGerman?'Simulierte Servicegebühr · ':'Simulated service fee · ')+formatFee(r.fee_cents),a);
    }
    if(!host||r.status!=='pending')continue;
    node('p',ui('Check the receipt ID with the sending courier before confirming.'),a);
    const actions=node('div','',a);
    actions.className='actions';
    for(const status of ['confirmed','declined']){
      const label=status==='confirmed'?ui('Confirm receipt'):ui('Decline receipt');
      button(actions,label,async()=>{
        if(stale()||!confirm(label+ui(' from ')+r.sender_name+ui('? This decision is final.')))return;
        const result=await db.from('locker_receipts').update({status})
          .eq('id',r.id).eq('host_id',org.id).eq('status','pending').select('id');
        if(stale())return;
        if(result.error)msg(ui('Could not record this decision. Check that the latest request still permits a partner locker.'));
        else msg(result.data?.length===1?ui('Receipt ')+ui(status)+'.':ui('No change. Check the latest receipt status.'));
        await load();
      });
    }
  }
}

const reasons={
  pickup_unavailable:ui('Pickup unavailable'),
  outside_service_area:ui('Outside service area'),
  too_late:ui('Too late to change delivery'),
  needs_detail:ui('More detail needed'),
  other:ui('Other')
};

async function load(){
  const expected=generation+1;
  try{await renderDashboard()}
  catch(error){
    if(expected!==generation)return;
    if(user&&!recovering&&$('workspace').hidden){
      $('admin').hidden=true;
      $('adminTools').replaceChildren();
      $('adminOrgs').replaceChildren();
      $('mfaPanel').replaceChildren();
      $('workspaceTitle').textContent=ui('Unable to load your dashboard');
      $('profileCard').hidden=$('businessCard').hidden=true;
      $('requests').parentElement.hidden=$('shipments').parentElement.hidden=true;
      $('workspace').hidden=false;
    }
    throw error;
  }
}
async function renderDashboard(){
  stopInbox();
  const n=++generation, u=user;
  if(!u||recovering)return;
  const stale=()=>n!==generation||user?.id!==u.id;
  // Hide old controls before rechecking access, including failed refreshes.
  $('workspace').hidden=$('admin').hidden=true;
  for(const id of ['adminBilling','storeBilling','metrics','statement','lockers','approval','adminTools','adminOrgs','mfaPanel','requests','shipments','retailerTools','identity','business'])
    $(id).replaceChildren();
  $('profile').reset();
  const admins=check(await db.from('platform_admins').select('user_id').eq('user_id',u.id));
  if(stale())return;
  if(admins.length){
    const assurance=check(await db.auth.mfa.getAuthenticatorAssuranceLevel());
    if(stale())return;
    $('admin').hidden=false;
    renderMfa(assurance,u,n);
    $('adminBusinesses').hidden=assurance.currentLevel!=='aal2';
    if(assurance.currentLevel!=='aal2')return;
    const orgs=check(await db.from('organizations').select('id,name,kind,verified,listed_for_assignment'));
    if(stale())return;
    if(!orgs.length)node('p',ui('No businesses registered yet.'),$('adminOrgs'));
    renderAdminTools(assurance,orgs);
    void renderBilling({admin:true,orgs,stale});
    {
      const shipments=check(await db.from('shipments').select('id,reference,courier_id').is('courier_id',null));if(n!==generation||user?.id!==u.id)return;const couriers=orgs.filter(o=>o.verified&&o.kind==='courier').map(o=>[o.id,o.name]);if(shipments.length&&couriers.length)entryForm($('adminTools'),ui('Assign unassigned shipment'),[['id',ui('Shipment'),shipments.map(s=>[s.id,s.reference])],['courier_id',ui('Courier'),couriers]],async d=>{const rows=check(await db.from('shipments').update({courier_id:d.courier_id}).eq('id',d.id).is('courier_id',null).select('id'));if(rows.length!==1)throw Error(ui('Shipment was not assigned. Refresh and retry.'));});}for(const org of orgs){const a=node('article','',$('adminOrgs'));node('strong',org.name+' · '+ui(org.kind),a);node('p',org.verified?ui('Verified'):ui('Pending'),a);if(org.verified && org.kind==='courier' && assurance.currentLevel==='aal2'){
    button(a,org.listed_for_assignment?ui('Remove from retailer directory'):ui('List for retailer assignment'),async()=>{
      const rows=check(await db.from('organizations').update({listed_for_assignment:!org.listed_for_assignment})
        .eq('id',org.id).eq('verified',true).eq('listed_for_assignment',org.listed_for_assignment).select('id'));
      msg(rows.length?ui('Directory updated.'):ui('No change. Check the latest listing.'));
      await load();
    });
  }
  if(!org.verified&&assurance.currentLevel==='aal2')button(a,ui('Verify business'),async()=>{const rows=check(await db.from('organizations').update({verified:true}).eq('id',org.id).select('id'));msg(rows.length?ui('Business verified.'):ui('Verification denied.'));await load()});}return;}
  const [memberships,organizations]=await Promise.all([
    db.from('memberships').select('organization_id').eq('user_id',u.id),
    db.from('organizations').select('id,name,kind,verified')
  ]);
  if(stale())return;
  const members=check(memberships), orgs=check(organizations), org=orgs[0];
  const verified=members.length===1 && orgs.length===1 &&
    org.verified && org.id===members[0].organization_id && ['retailer','courier'].includes(org.kind);
  const role=verified?org.kind:members.length||orgs.length?'pending':'recipient';
  $('workspaceTitle').textContent=({
    recipient:ui('Recipient dashboard'), retailer:ui('Retailer dashboard'),
    courier:ui('Courier dashboard'),pending:ui('Business verification pending')
  })[role];
  $('identity').textContent=(u.email||ui('Signed in'))+ui(' · Account ID: ')+u.id;
  $('profileCard').hidden=role!=='recipient';
  $('businessCard').hidden=role==='recipient';
  $('requests').parentElement.hidden=$('shipments').parentElement.hidden=role==='pending';
  if(org)node('p',org.name+' · '+ui(org.kind),$('business'));
  if(role==='pending'){
    node('p',ui('Shipment access requires a verified business membership.'),$('business'));
    $('workspace').hidden=false;
    return;
  }
  const scope={recipient:'recipient_id',courier:'courier_id',retailer:'retailer_id'}[role];
  const owner=role==='recipient'?u.id:org.id;
  const [profile,ships,requests,directory,approval,receipts]=await Promise.all([
    role==='recipient'?db.from('profiles').select('display_name,preferences,locale').eq('user_id',u.id).maybeSingle():null,
    db.from('shipments').select('id,reference,courier_id'+(role==='courier'?'':','+scope))
      .eq(scope,owner).order('created_at',{ascending:false}),
    db.from('delivery_requests').select('id,shipment_id,instruction,allow_partner_locker,status,decline_reason,created_at,decided_at')
      .order('created_at',{ascending:false}),
    role==='retailer'?db.from('assignable_couriers').select('id,name').order('name'):null,
    role==='recipient'?db.from('parcel_approvals').select('code,retailer_name,reference,expires_at').maybeSingle():null,
    role==='courier'?db.from('locker_receipts')
      .select('id,shipment_id,sender_id,host_id,sender_name,host_name,status,created_at,decided_at,fee_cents')
      .order('created_at',{ascending:false}):null
  ]);
  if(stale())return;
  const shipments=check(ships).filter(x=>x[scope]===owner);
  const byId=new Map(shipments.map(x=>[x.id,x]));
  const history=check(requests).filter(x=>byId.has(x.shipment_id));
  const latest=new Map();
  for(const item of history){
    if(!latest.has(item.shipment_id)||item.status==='pending')latest.set(item.shipment_id,item);
  }
  if(role==='courier'){
    void renderStatement(org,stale);
    if(receipts.error)node('p',ui('Locker receipts are unavailable. Refresh to retry.'),$('lockers'));
    else renderLockers(org,receipts.data||[],byId,latest,stale);
  }
  let savedPreference='';
  const options=directory?check(directory).map(c=>[c.id,c.name]):[];
  if(profile){
    showApproval(check(approval),stale);
    const p=check(profile);
    savedPreference=p?.preferences?.trim()||'';
    for(const k of ['display_name','preferences','locale'])
      $('profile').elements[k].value=p?.[k]??(k==='locale'?'en':'');
  }
  if(role==='retailer'){
    void renderMetrics(org,stale);
    void renderBilling({orgs:[org],stale});
    node('p',ui('Your retailer ID · ')+org.id,$('retailerTools'));
    node('p',ui('Give this ID and the exact parcel reference to the recipient. Ask them to create a one-time code in their dashboard.'), $('retailerTools'));
    entryForm($('retailerTools'),ui('Create shipment'),[
      ['link_code',ui('One-time parcel code')],['reference',ui('Parcel reference')],
      ['courier_id',ui('Courier'),[['none',ui('Assign later')],...options]]
    ],d=>createShipment({...d,retailer_id:org.id}));
    if(!options.length)node('p',ui('No couriers listed yet. You can assign one later.'),$('retailerTools'));
  }
  if(!shipments.length)node('p',ui('No shipments assigned yet.'),$('shipments'));
  for(const x of shipments){
    const a=node('article','',$('shipments'));
    node('strong',x.reference,a);
    node('p',x.courier_id?ui('Courier assigned'):ui('Awaiting courier assignment'),a);
    if(role==='retailer'&&!x.courier_id&&options.length){
      entryForm(a,ui('Assign courier'),[['courier_id',ui('Courier'),[['',ui('Choose a courier')],...options]]],async d=>{
        const rows=check(await db.from('shipments').update({courier_id:d.courier_id})
          .eq('id',x.id).eq('retailer_id',org.id).is('courier_id',null).select('id'));
        if(rows.length!==1)throw Error();
      });
    }
    const current=latest.get(x.id);
    if(current){
      const summary=node('div','',a);
      summary.className='request-status '+current.status;
      const prompt={
        pending:!x.courier_id
          ?(role==='retailer'?ui('Assign a courier to review this request.'):ui('Waiting for the store to assign a courier.'))
          :(role==='courier'?ui('Review this request under Delivery requests.'):ui('Waiting for the courier to respond.')),
        accepted:ui('The courier accepted the instruction. Delivery is still unconfirmed.'),
        rejected:ui('The courier declined the instruction.')+(current.decline_reason?' '+reasons[current.decline_reason]+'.':''),
        withdrawn:ui('The recipient withdrew this request.')
      };
      node('strong',ui('Latest request · ')+ui(current.status),summary);
      node('p',prompt[current.status]||ui('Refresh to see the latest decision.'),summary);
    }
    if(role!=='recipient')continue;
    if(current?.status==='pending'){
      node('p',ui('You can withdraw this under Delivery requests.'),a);
      continue;
    }
    const form=node('form','',a);
    const input=node('textarea','',node('label',ui('Delivery instruction'),form));
    input.maxLength=1000;
    input.required=true;
    input.oninput=()=>input.setCustomValidity('');
    if(savedPreference){
      const use=button(form,ui('Use saved preferences'),async()=>{
        if(stale()||(input.value.trim()&&!confirm(ui('Replace your draft with your saved preferences?'))))return;
        input.value=savedPreference;
        input.setCustomValidity('');
        input.focus();
      });
      use.className='secondary';
    }
    node('p',ui('Review before sending. The store and assigned courier can read this instruction. Leave out passwords and access codes.'),form);
    const consent=node('label','',form);
    const locker=node('input','',consent);
    locker.type='checkbox';
    locker.checked=false;
    node('span',ui('Allow the courier to use a verified partner locker for this request. The partner sees a receipt without your delivery instructions.'),consent);
    const submit=node('button',ui('Submit request'),form);
    form.onsubmit=e=>{
      e.preventDefault();
      if(stale()||submit.disabled)return;
      if(!input.value.trim()){
        input.setCustomValidity(ui('Enter delivery instructions.'));
        return input.reportValidity();
      }
      action(async()=>{
        submit.disabled=true;
        try{
          const result=await db.from('delivery_requests').insert({shipment_id:x.id,instruction:input.value.trim(),allow_partner_locker:locker.checked});
          if(stale())return;
          if(result.error?.code==='23505'){
            msg(ui('There is already a pending request. Review it under Delivery requests.'));
          }else{
            check(result);
            msg(ui('Request submitted.'));
          }
          await load();
        }finally{submit.disabled=false}
      });
    };
  }
  if(!history.length)node('p',ui('No delivery requests yet.'),$('requests'));
  for(const x of history){
    const a=node('article','',$('requests'));
    node('strong',byId.get(x.shipment_id).reference+' · '+ui(x.status),a);
    node('p',x.instruction,a);
    node('small',x.allow_partner_locker?ui('Partner locker allowed'):ui('Partner locker not authorised'),a);
    if(x.created_at)node('small',ui('Submitted ')+new Date(x.created_at).toLocaleString(isGerman?'de-DE':'en-GB'),a);
    if(x.decline_reason)node('p',reasons[x.decline_reason]||ui('Other'),a);
    if(x.decided_at)node('small',ui('Decision recorded ')+new Date(x.decided_at).toLocaleString(isGerman?'de-DE':'en-GB'),a);
    if(x.status!=='pending')continue;
    async function decide(status,reason){
      if(stale())return;
      const changes={status};
      if(reason)changes.decline_reason=reason;
      const rows=check(await db.from('delivery_requests').update(changes)
        .eq('id',x.id).eq('status','pending').select('id'));
      if(stale())return;
      msg(rows.length===1?ui('Request ')+ui(status)+'.':ui('No change. Check the latest request status.'));
      await load();
    }
    if(role==='recipient')button(a,ui('Withdraw request'),async()=>{
      if(confirm(ui('Withdraw this pending delivery request?')))await decide('withdrawn');
    });
    if(role==='courier'){
      button(a,ui('Accept'),()=>decide('accepted'));
      const select=node('select','',node('label',ui('Reason for rejection (optional)'),a));
      for(const [key,label] of [['',ui('No reason selected')],...Object.entries(reasons)])
        node('option',label,select).value=key;
      button(a,ui('Reject'),()=>decide('rejected',select.value));
    }
  }
  renderInbox(u.id,stale);
  $('workspace').hidden=false;
}

function renderMfa(assurance,u,n){const panel=$('mfaPanel');panel.replaceChildren();if(assurance.currentLevel==='aal2'){node('p',ui('Two-factor authentication active.'),panel);return;}node('h2',ui('Administrator security'),panel);button(panel,ui('Set up or verify authenticator'),async()=>{const factors=check(await db.auth.mfa.listFactors());if(user?.id!==u.id||generation!==n)return;let factor=factors.totp.find(x=>x.status==='verified');panel.replaceChildren();if(!factor){const enrolled=check(await db.auth.mfa.enroll({factorType:'totp',friendlyName:'ParcelBridge administrator'}));if(user?.id!==u.id||generation!==n)return;factor=enrolled;node('p',ui('Add this setup key manually in your authenticator app. Keep it private.'),panel);node('code',enrolled.totp.secret,panel);}const f=document.createElement('form');panel.append(f);const l=node('label',ui('Six-digit authenticator code'),f),input=document.createElement('input');input.required=true;input.inputMode='numeric';input.autocomplete='one-time-code';input.pattern='[0-9]{6}';l.append(input);const b=node('button',ui('Verify code'),f);f.onsubmit=e=>{e.preventDefault();action(async()=>{if(user?.id!==u.id||generation!==n)return;b.disabled=true;try{check(await db.auth.mfa.challengeAndVerify({factorId:factor.id,code:input.value}));if(user?.id!==u.id||generation!==n)return;panel.replaceChildren();msg(ui('Two-factor verification completed.'));await load()}finally{b.disabled=false}})};});}
function entryForm(parent,title,fields,submit,label=ui('Save')){
  const renderVersion=generation;
  const owner=user?.id;
  const inactive=()=>generation!==renderVersion||!owner||user?.id!==owner||recovering;
  node('h2',title,parent);const f=document.createElement('form');parent.append(f);for(const [name,label,options] of fields){const l=node('label',label,f),i=document.createElement(options?'select':'input');i.name=name;i.required=true;if(options){for(const [value,text] of options){const o=node('option',text,i);o.value=value}}else i.maxLength=100;if(name==='link_code'){i.autocomplete='off';i.spellcheck=false}l.append(i)}const b=node('button',label,f);f.onsubmit=e=>{e.preventDefault();if(inactive()||b.disabled)return;
  action(async()=>{
    b.disabled=true;
    try{
      const saved=await submit(Object.fromEntries(new FormData(f)));
      if(saved===false||inactive())return;
      msg(ui('Saved.'));
      await load();
    }finally{b.disabled=false}
  })};
}
function renderAdminTools(assurance,orgs){const p=$('adminTools');p.replaceChildren();if(assurance.currentLevel!=='aal2')return;const opts=orgs.map(o=>[o.id,o.name]);entryForm(p,ui('Register business'),[['name',ui('Business name')],['kind',ui('Business type'),[['retailer',ui('Retailer')],['courier',ui('Courier')]]]],async d=>check(await db.from('organizations').insert(d)));if(opts.length)entryForm(p,ui('Assign existing account'),[['organization_id',ui('Business'),opts],['user_id',ui('Account UUID')]],async d=>check(await db.from('memberships').insert(d)));const retailers=orgs.filter(o=>o.verified&&o.kind==='retailer').map(o=>[o.id,o.name]);const couriers=orgs.filter(o=>o.verified&&o.kind==='courier').map(o=>[o.id,o.name]);if(retailers.length)entryForm(p,ui('Create assigned shipment'),[['link_code',ui('One-time parcel code')],['reference',ui('Parcel reference')],['retailer_id',ui('Retailer'),retailers],['courier_id',ui('Courier'),[['none',ui('Not assigned')],...couriers]]],createShipment);}
// Clear private content synchronously. Defer API calls until the auth callback finishes.
function session(s){
  const next=s?.user||null;
  const changed=user?.id!==next?.id;
  const version=++generation;
  stopInbox();
  $('workspace').hidden=$('admin').hidden=$('adminBusinesses').hidden=true;
  $('profileCard').hidden=$('businessCard').hidden=true;
  for(const id of ['adminBilling','storeBilling','metrics','statement','lockers','approval','adminTools','retailerTools','mfaPanel',
      'adminOrgs','shipments','requests','business','identity'])$(id).replaceChildren();
  $('workspaceTitle').textContent=ui('Your workspace');
  $('profile').reset();
  $('reset').reset();
  if(changed){
    msg('');
    $('auth').reset();
  }
  user=next;
  if(!user)recovering=false;
  $('recovery').hidden=!recovering;
  $('landing').hidden=!!user;
  $('logout').hidden=!user;
  if(user&&!recovering)setTimeout(()=>{
    if(version===generation&&user?.id===next.id)action(load);
  },0);
}
$('start').onclick=()=>$('account').scrollIntoView({behavior:'smooth'});$('auth').onsubmit=e=>{e.preventDefault();const f=e.currentTarget, data=new FormData(f), signup=e.submitter?.value==='signup';action(async()=>{for(const b of f.querySelectorAll('button'))b.disabled=true;try{const credentials={email:data.get('email'),password:data.get('password')};const result=check(await (signup?db.auth.signUp({...credentials,options:{emailRedirectTo:redirectTo}}):db.auth.signInWithPassword(credentials)));f.reset();msg(signup&&!result.session?ui('Check your email to confirm your account.'):ui('Signed in.'))}finally{for(const b of f.querySelectorAll('button'))b.disabled=false}})};
$('profile').onsubmit=e=>{e.preventDefault();const f=new FormData(e.currentTarget);action(async()=>{const id=user.id;const values={display_name:f.get('display_name'),preferences:f.get('preferences'),locale:f.get('locale')};const existing=check(await db.from('profiles').select('user_id').eq('user_id',id).maybeSingle());
if(user?.id!==id)return;
const rows=check(await (existing?db.from('profiles').update(values).eq('user_id',id):db.from('profiles').insert({...values,user_id:id})).select('user_id'));
if(rows.length!==1)throw Error();msg(ui('Preferences saved.'));await load()})};$('logout').onclick=()=>action(async()=>{check(await db.auth.signOut());msg(ui('Signed out.'))});$('refresh').onclick=()=>action(load);$('adminRefresh').onclick=()=>action(load);function emailAction(id,fn){$(id).onclick=()=>action(async()=>{const field=$('auth').elements.email;if(!field.reportValidity())return;$(id).disabled=true;try{const result=await fn(field.value);if(result.error&&(!result.error.status||result.error.status===429||result.error.status>=500))throw Error(ui('Email service temporarily unavailable. Please try again later.'));msg(ui('If the address is eligible, an email will arrive shortly. Check your inbox and spam folder.'));}finally{$(id).disabled=false}})}
emailAction('forgot',email=>db.auth.resetPasswordForEmail(email,{redirectTo}));
emailAction('resend',email=>db.auth.resend({type:'signup',email,options:{emailRedirectTo:redirectTo}}));
$('reset').onsubmit=e=>{e.preventDefault();const f=e.currentTarget,d=new FormData(f);action(async()=>{if(!recovering||!user)throw Error(ui('Open a valid recovery email first.'));if(d.get('password')!==d.get('confirm'))throw Error(ui('Passwords do not match.'));check(await db.auth.updateUser({password:d.get('password')}));check(await db.auth.signOut());recovering=false;f.reset();msg(ui('Password updated. Please sign in again.'));session(null);})};
db.auth.onAuthStateChange((event,s)=>{
  if(event==='PASSWORD_RECOVERY')recovering=true;
  else if(user?.id!==s?.user?.id)recovering=false;
  session(s);
});
