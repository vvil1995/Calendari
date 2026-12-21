# Voltombra · L’equip al complet

El capítol s’obre el 23 de desembre de 2026 a les 00.00 h de Barcelona. Desa l’estat sota `chapters[23]`. El mode de prova utilitza un desament independent i els accessos directes a proves no hi escriuen.

[Prova el capítol complet](https://vvil1995.github.io/Calendari/dia23.html?test=1)

Afegeix `&prova=ciutat`, `punteria`, `sigil`, `colors`, `memory`, `symbols`, `cursa`, `conduccio`, `rescat`, `sales` o `final` després de `?test=1`. Les sèries de tres proves admeten `&nivell=1`, `2` o `3`. En reprendre una prova es carrega l’inici de la ronda actual, amb l’excepció de la conducció, que conserva l’últim punt de control.

- `guio.mjs` conté els diàlegs en text editable. El retorn a casa fa servir el menjador original.
- `mapes.mjs` conté els sectors, patrons dels guardians i les sales cooperatives.
- `equip.mjs` amplia l’equip de Neòpolis i el motor de plataformes de la Realitat 21. Els blocs segueixen una guia amb dues posicions.
- `pantalla.mjs` reutilitza el moviment i la interacció per proximitat del menjador del dia 20.
- `arcade.mjs` adapta la projecció de carrils de Fasia Rush i defineix les dianes i la conducció amb punts de control.
- `logica.mjs` i `puzles.mjs` defineixen la lògica i els controls de les proves de l’arxiu.

## Revisió del barri

- [Investigació als suburbis](https://vvil1995.github.io/Calendari/dia23.html?test=1&prova=ciutat)
- [Enfrontament al carrer](https://vvil1995.github.io/Calendari/dia23.html?test=1&prova=punteria)
- [Vestíbul](https://vvil1995.github.io/Calendari/dia23.html?test=1&prova=sigil&nivell=1)
- [Arxiu i passadissos](https://vvil1995.github.io/Calendari/dia23.html?test=1&prova=sigil&nivell=2)
- [Zona restringida](https://vvil1995.github.io/Calendari/dia23.html?test=1&prova=sigil&nivell=3)

`barri.mjs` defineix el guió ramificat dels veïns, els quatre mapes urbans i les tres plantes dibuixades a mà. `punteria.mjs` conté els patrons i els punts fixos d’aparició. Les partides antigues que encara eren al barri comencen la investigació al primer carrer i conserven els fragments. Les partides en fases posteriors reprenen la fase desada.
