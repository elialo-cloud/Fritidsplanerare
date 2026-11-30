# Lovplaneraren – Fritids

En enkel gemensam planering för fritidsverksamhet under loven. Det här är inte ett personalschema.

## Innehåll
- Separata lovplaner, till exempel jullov, sportlov, påsklov och sommarlov.
- Dagar som kolumner.
- Dra och släpp Lunch, Mellis, Pyssel, Utomhuslek, IKT, Film och egna aktiviteter.
- Redigera tid, beskrivning, färg och vilka elevgrupper aktiviteten gäller.
- Elevantal för F-klass, åk 1–2 och åk 3–6.
- Kopiera, döp om och ta bort dagar.
- Exportera schemat som PNG.
- Autosparning till Cloudflare D1.

## Cloudflare Pages + D1
1. I Cloudflare Pages-projektet kopplar du GitHub-repot.
2. Skapa en D1-databas, exempelvis `fritidsplaneraren`.
3. Kör SQL-innehållet i `lovschema/schema.sql` i databasens Console.
4. Lägg till en D1 binding i Pages Settings → Functions → D1 database bindings:
   - Variable name: `DB`
   - D1 database: databasen du nyss skapade.
5. Deploya om Pages-projektet efter att bindingen lagts till.

Appen ligger i mappen `lovschema`, så öppna `/lovschema/` på webbplatsen.

## Delning och skydd
Alla som når adressen kan i nuläget läsa och redigera samma lovplaner. Lägg inte in barnnamn eller känsliga personuppgifter. Innan skarp användning bör Cloudflare Access begränsa åtkomsten till fritidspersonalen.
