# L’últim portal · dia 24

El dia s’obre el 24 de desembre de 2026 a les 00.00 de Barcelona. L’índex i l’entrada directa comproven la data. El progrés del capítol es troba a chapters[24] de multivers-nadal. El mode de prova utilitza multivers-nadal-test i opened-24-test. És una previsualització pública amb dades separades, sense autenticació.

## Proves

- [Comença una prova nova](https://vvil1995.github.io/Calendari/dia24.html?test=1&inici=1)
- [Reprèn la prova](https://vvil1995.github.io/Calendari/dia24.html?test=1)
- [Entrada a l’arena](https://vvil1995.github.io/Calendari/dia24.html?test=1&boss=1)
- [Cop final i retorn a la màquina, sense desar](https://vvil1995.github.io/Calendari/dia24.html?test=1&victoria=1)
- [Màquina](https://vvil1995.github.io/Calendari/dia24.html?test=1&cristalls=1)
- [Epíleg](https://vvil1995.github.io/Calendari/dia24.html?test=1&final=1)
- [Etiquetes per imprimir en A4](https://vvil1995.github.io/Calendari/multivers/final/cristalls.pdf)

Cada enllaç directe substitueix el punt de control de prova del dia 24. En recarregar, es reprèn el punt actual. Una partida inacabada torna al principi del portal corresponent. La màquina fa servir les mateixes pistes i contrasenyes en els dos modes. La previsualització del final no escriu cap desament.

| Portal | Joc | Escena prèvia |
|---|---|---|
| 1 | [Pluja de Lacasitos](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=1) | [Dia 1](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=1) |
| 2 | [Memory](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=2) | [Dia 2](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=2) |
| 3 | [Paraula a paraula](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=3) | [Dia 4](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=3) |
| 4 | [La batalla de xocolata](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=4) | [Dia 6](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=4) |
| 5 | [Flower Bubble](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=5) | [Dia 15](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=5) |
| 6 | [Inspector Hulk](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=6) | [Dia 17](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=6) |
| 7 | [El penjat](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=7) | [Dia 18](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=7) |
| 8 | [Royal Casino Nadalenc](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=8) | [Dia 12](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=8) |
| 9 | [El Grinch](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=9) | [Dia 11](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=9) |
| 10 | [Patri sota zero](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=10) | [Dia 13](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=10) |
| 11 | [La torre de xocolata](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=11) | [Dia 19](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=11) |
| 12 | [El món del Hulk](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=12) | [Dia 21](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=12) |
| 13 | [Neòpolis 3026](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=13) | [Dia 22](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=13) |
| 14 | [Voltombra](https://vvil1995.github.io/Calendari/dia24.html?test=1&portal=14) | [Dia 23](https://vvil1995.github.io/Calendari/dia24.html?test=1&transicio=14) |

## Integració

El joc principal carrega una única pàgina original dins d’un iframe srcdoc. Abans dels scripts originals, motor.mjs instal·la un magatzem efímer i un adaptador per a l’àudio, la pausa i el resultat. Els motors consulten window.portal24 únicament dins d’aquest context. La batalla naval funciona en local sense carregar Supabase. Si es canvia l’estructura dels scripts originals, reviseu també mount. El pare comprova la finestra emissora i l’origen abans de registrar un resultat.

Executeu node multivers/final/valida.mjs per verificar els reptes amb els motors originals. Per regenerar el PDF obriu imprimeix.html des del servidor i imprimiu en A4 a escala real sense capçaleres ni peus.

## Combat

- [Fúria](https://vvil1995.github.io/Calendari/dia24.html?test=1&boss=1&fase=1)
- [Fortalesa](https://vvil1995.github.io/Calendari/dia24.html?test=1&boss=1&fase=2)
- [Última esperança](https://vvil1995.github.io/Calendari/dia24.html?test=1&boss=1&fase=3)

Els accessos directes substitueixen el punt de control de prova. Cada fase es reconstrueix amb tres vides. En tocar Cop final i encertar, el joc desa la victòria abans de la celebració. El desè cristall marca el dia com a completat.

Fletxes per caminar, Majúscules per córrer, espai per saltar, X per atacar, E per interactuar, 1/2/3 per triar personatge. En mòbil juga en horitzontal.

Executeu `node multivers/final/valida-combat.mjs` per simular els tres recorreguts complets i les derrotes.

## El darrer regal

La màquina conserva els identificadors de les etiquetes impreses. Les contrasenyes són part del joc i es poden consultar al codi font. El reproductor i la descàrrega només s’ofereixen després dels deu cristalls i la carta, quan el servidor té el fitxer original `De_dos_a_quatre_comprimit.mp4`. Els fitxers allotjats a GitHub Pages són públics.

## Proves presencials

Cada color de `proves.mjs` correspon a un cristall de `config.mjs`. La validació del Víctor es desa a `chapters[24].trials` i el codi encertat a `chapters[24].found`. Els cristalls ja recuperats conserven la validació. Els temporitzadors són orientatius. Per evitar revelar la resposta, els secrets es tornen a amagar en sortir de la pantalla.

El cristall vermell mostra les dues fotografies confirmades del Memory, la 07 de Tailàndia i la 08 d’Indonèsia.
