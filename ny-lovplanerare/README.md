# Ny Lovplanerare

En fristående, nybyggd lovplanerare för fritids. Den gamla webbplatsen och den tidigare mappen `lovschema/` lämnas orörda.

## Funktioner
- Veckovy med en kolumn per dag.
- Tidslinje 08:00–18:00 med 30-minutersrutnät och tidsmarkeringar.
- Dra aktivitetskort från paletten till en dag och tid.
- Dra befintliga aktiviteter mellan tider och dagar.
- Samma dragfunktion med mus och pekskärm (Pointer Events).
- Klicka på ett aktivitetsblock för att redigera tider, namn, målgrupp, färg och beskrivning.
- Flera lovplaner, dagar, elevantal och automatisk sparning via API.
- Skriv ut / spara som PDF via webbläsarens utskriftsdialog.

## Publicering
Öppna `/ny-lovplanerare/` på webbplatsen efter att GitHub Pages har publicerat ändringen.

## Delad lagring
Appen använder `/api/lovschema` och den befintliga Cloudflare Pages Function i `functions/api/lovschema.js`. För delad lagring krävs att Cloudflare Pages-projektet har en D1-databasbunden variabel `DB` och att tabellen `lov_state` är skapad enligt `lovschema/schema.sql`.

Om API:t inte är anslutet visas appen i lokal förhandsvisning och statusraden talar om att gemensam sparning inte är tillgänglig. Den låtsas inte att ändringar har sparats.

## Viktigt
Sidan har ingen inloggning i sig. Begränsa åtkomst med Cloudflare Access innan den används med personal eller uppgifter som inte ska vara offentliga. Skriv inte in barns personuppgifter.
