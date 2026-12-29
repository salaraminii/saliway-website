---
title: Vad är en webhook? Enkelt förklarat med exempel
description: En webhook låter ett system säga till ett annat när något händer. Så fungerar det, med exempel från små företag och verktyg som n8n och Make.
---

> En webhook är ett automatiskt meddelande från ett system till ett annat. Det skickas direkt när något händer, till exempel när en kund betalar. Så slipper systemen fråga varandra hela tiden.

## Webhook med enkla ord

Tänk dig att du väntar på ett paket. Du kan gå till brevlådan var tionde minut och titta. Eller så får du ett sms när paketet har kommit.

En webhook är sms:et. Systemet som har nyheten säger själv till, i samma stund som något händer.

Det andra sättet kallas polling. Då frågar ett system ett annat om och om igen om något har hänt. Oftast är svaret nej.

## Hur fungerar en webhook?

En webhook har alltid tre delar:

1. **En händelse.** Något händer i ett system, till exempel en ny beställning.
2. **En adress.** Systemet som ska få beskedet har en egen webbadress, en så kallad webhook-URL.
3. **Ett meddelande.** Det första systemet skickar uppgifterna till adressen, oftast som en kort text i formatet JSON.

När meddelandet kommer fram kan det mottagande systemet göra något direkt. Det kan spara uppgifterna, skicka ett mejl eller starta ett längre flöde.

## Ett exempel från ett litet företag

Tänk dig en liten webbutik som säljer kaffe. Varje beställning ska in i ett kalkylark, och kunden ska få ett tackmejl.

Utan webhook kopierar någon varje beställning för hand. Det tar några minuter per order, och det är lätt att göra fel.

Med en webhook går det till så här:

1. Kunden betalar i webbutiken.
2. Webbutiken skickar en webhook med ordern till ett automatiseringsverktyg.
3. Verktyget lägger in ordern i kalkylarket och skickar tackmejlet.

Allt sker inom några sekunder, utan att någon behöver göra något.

Samma idé fungerar med AI. Ett nytt kundmejl kan skickas vidare till en AI som skriver ett förslag på svar. En person läser och godkänner svaret innan något skickas.

## Var används webhooks?

De flesta moderna webbtjänster kan skicka webhooks. Några vanliga exempel:

- **Webbutiker** som Shopify och WooCommerce: en ny order eller en ny kund.
- **Betalningar** som Stripe: en betalning har gått igenom eller misslyckats.
- **Formulär och bokningar:** någon har fyllt i ett formulär eller bokat en tid.
- **Chattbotar:** ett nytt meddelande har kommit in.

Vi använder själva en webhook i Telegram. När någon skriver till Sali, vår AI-assistent, skickar Telegram meddelandet direkt till vår server.

## Webhook eller API: vad är skillnaden?

Ett API är som en disk där du kan ställa frågor och få svar. Du bestämmer själv när du frågar.

En webhook är tvärtom. Där är det systemet som hör av sig till dig när något har hänt.

Många automatiseringar använder båda. Webhooken säger att något har hänt, och sedan hämtar flödet fler uppgifter via API:et.

## Så kopplar du en webhook i n8n eller Make

Du behöver inte kunna programmera för att ta emot en webhook. I verktyg utan kod går det till ungefär så här:

1. Skapa ett nytt flöde som börjar med en webhook. I n8n heter steget Webhook, och i Make heter det Custom webhook.
2. Kopiera webbadressen som verktyget skapar.
3. Klistra in adressen i inställningarna för webhooks i tjänsten som ska skicka.
4. Gör en testbeställning eller fyll i ett testformulär, så att verktyget ser hur uppgifterna ser ut.
5. Bygg resten av flödet: vad ska hända när meddelandet kommer?

## Tre saker att tänka på

- **Säkerhet.** Håll webhook-adressen hemlig, och använd en hemlig nyckel om tjänsten har det. Då kan bara rätt tjänst skicka.
- **När mottagaren inte svarar.** Om ditt verktyg är nere kan ett meddelande gå förlorat. Många tjänster försöker igen en stund, men inte alla.
- **Personuppgifter.** Ett webhook-meddelande kan innehålla namn och e-post. Skicka bara de uppgifter som flödet behöver.

Vår egen Telegram-webhook tar bara emot meddelanden med rätt hemliga nyckel. Alla andra får nej direkt.

## När behövs ingen webhook?

En webhook passar när något ska hända direkt. Men allt behöver inte gå på sekunden.

Vill du bara ha en sammanfattning en gång om dagen räcker ett schemalagt flöde. Det hämtar uppgifterna vid en fast tid, till exempel varje morgon klockan åtta.

Om tjänsten du använder inte kan skicka webhooks, fungerar ett schema också bra. Det viktiga är att arbetet blir gjort, inte vilken teknik som används.

## Vill du komma igång?

Ofta börjar vi med en uppgift som upprepas varje dag, till exempel nya beställningar eller bokningar. Där gör en webhook snabbt skillnad.

Läs mer om [AI-automatisering](/services/automation), eller [boka ett gratis samtal](/contact) på 30 minuter. Vi hittar gärna den första uppgiften tillsammans med dig.

## Vanliga frågor

### Behöver jag kunna programmera för att använda webhooks?

Nej. I verktyg som n8n och Make kopplar du en webhook genom att kopiera och klistra in en adress. Det kan vara bra med hjälp första gången.

### Kostar webhooks pengar?

Själva webhooken kostar ingenting. Verktyget som tar emot den kan däremot kosta, beroende på hur mycket det används.

### Är webhooks säkra?

Ja, om de sätts upp rätt. Håll adressen hemlig, använd en hemlig nyckel och skicka bara de uppgifter som behövs.

### Kan en webhook skicka information åt båda hållen?

Nej, en webhook går åt ett håll: från systemet där något händer till systemet som ska reagera. Behöver flödet hämta mer, används oftast ett API.
