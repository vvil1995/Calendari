# Fotografies del catàleg

Desa aquí les fotografies reals retallades, de `01.webp` a `20.webp`, sense preus, etiquetes ni descomptes. El fitxer [productes.json](../productes.json) té un registre per producte.

Per activar una fitxa, indica la URL directa d’Amazon Espanya, el preu sense enviament en cèntims, la data de comprovació (AAAA-MM-DD) i l’estat `verificat`. Els productes del Jan també requereixen confirmar l’adequació de 0 a 6 mesos. Deixa `preu_arrodonit_centims` buit fins que hi hagi preu real. El joc i la revisió sempre el calculen automàticament a partir del preu real.

Amazon ha retornat HTTP 503 per als 20 enllaços. S’han conservat les URL originals i s’han resolt les tres adreces escurçades (14, 17 i 18) a les fitxes corresponents. Les dades pendents no s’utilitzen en el joc real.

Per actualitzar també els valors calculats del fitxer, executa `node dia14/actualitza-preus.mjs` des de l’arrel del repositori. En llibres, comprova que la fitxa sigui l’edició física en castellà.
