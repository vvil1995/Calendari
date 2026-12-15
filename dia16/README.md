# La batalla dels campions

El dia 16 s’obre a les 00.00 h de Barcelona. El joc local i la CPU no depenen de Supabase. El mode de prova té partides, trofeus i sales propis. A la portada, «Jugar» obre la sala de trofeus.

## Activació de les sales

1. Obre el **SQL Editor** del mateix projecte Supabase que fan servir el Memory i el Hitster del calendari. La referència és `oxphchlqneroocjnokca`.
2. Copia tot el contingut de [champions.sql](champions.sql) en una consulta nova i prem **Run**. És una migració transaccional. Crea tres taules amb prefix `champions_` a l’esquema privat `champions_private` i el procediment públic `champions_room`.
3. L’autenticació anònima ha d’estar habilitada al projecte, igual que als altres jocs amb sales. No afegeixis `champions_private` a la llista d’esquemes exposats per la Data API.
4. Per provar-ho, obre el dia 16 amb `?test=1` en dos navegadors, crea una sala al primer i comparteix-ne el codi. La reconnexió conserva la identitat a la mateixa instal·lació del navegador on s’havia entrat a la sala.

Les taules tenen RLS i cap permís directe per a clients. Les operacions autoritzades passen pel procediment, que comprova la pertinença a la sala, el torn i la revisió. El servidor només retorna la mà de qui consulta la partida. El navegador utilitza la clau publicable existent.

## Fitxers

- `taulers.mjs` conté els quatre motors de tauler i la CPU.
- `campionat.mjs` gestiona l’ordre, la puntuació, les repeticions i el desempat.
- `joc.js` i `estils.css` implementen la interfície i el desament local.
- `sala.mjs` comunica el navegador amb el procediment de Supabase.
- `art/` conté les il·lustracions WebP del campionat.
