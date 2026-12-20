# Neòpolis 3026

El dia 22 s’obre a les 00.00 h del 22 de desembre de 2026 a Barcelona. El capítol desa la seva partida sota `chapters[22]` al progrés del multivers. El camp `rooms` guarda l’estat de les proves gravitacionals i el punt segur de cadascuna. Si es reprèn una sala cooperativa a mig fer, es recupera des de l’inici d’aquella sala. Les sales i proves superades es conserven.

## Enllaços de prova

- [Capítol complet amb desament de prova](https://vvil1995.github.io/Calendari/dia22.html?test=1)
- [Ciutat](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=ciutat)
- [Centre gravitatori](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=gravetat)
- [Fàbrica](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=fabrica)
- [Arxiu](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=arxiu)
- [Programació de robots](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=robot)
- [Connexions neuronals](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=xarxa)
- [Circuit elèctric](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=circuit)
- [Seqüència final](https://vvil1995.github.io/Calendari/dia22.html?test=1&prova=final)

A les cinc sèries de deu nivells, afegeix `&nivell=4` fins a `&nivell=10` per provar els reptes nous. Les entrades `prova` comencen una sessió aïllada. La preferència de so es desa al perfil de prova.

## Peces compartides

- `equip.mjs` conserva la posició dels dos personatges i selecciona el personatge actiu.
- `mapes.mjs` defineix el recorregut i les interaccions de les sis proves de plataformes i de la ciutat.
- `plataformes.mjs` fa servir la física del dia 21 i hi afegeix els conductes i les plaques cooperatives.
- `arxiu.mjs` conté els taulers, les regles i la validació dels traçats. La detecció d’energia reutilitza el circuit del dia 20.
- `historia.mjs` conté el guió editable. Els assets locals són WebP.
