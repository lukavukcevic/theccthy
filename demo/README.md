# T3C

Interaktivni demo je na [calculationcompany.com/demo/](https://calculationcompany.com/demo/). Za lokalni pregled otvori `demo/index.html` u pregledniku. Nema instalacije ni pakovanja.

- `demo/index.html` sadrži stranice konzole.
- `assets/demo.css` određuje izgled konzole i reprodukcije.
- `assets/demo.js` sadrži simulaciju, grafikone, kontrole i redosljed scena.
- `assets/node.svg` je crtež servera. Logo, favicon i Space Mono su zajednički sa glavnim sajtom.

## Demonstracija

Direktan link za automatsko pokretanje je [calculationcompany.com/demo/#play](https://calculationcompany.com/demo/#play).

Dugme **Play demo** pokreće demonstraciju bez zvuka koja traje 30 sekundi. Pomjeranje miša ili dodir prikazuje kontrole. Razmak pauzira i nastavlja, strelice lijevo i desno mijenjaju scenu, a Esc ili dugme × zatvara demonstraciju i vraća prethodni rad.

| Vrijeme | Prikaz |
| --- | --- |
| 00–04 s | Konfiguracija servera i grafikoni |
| 04–12 s | Analiza incidenta uz prikaz generisanja odgovora |
| 12–17 s | Test sa 1, 5, 10, 20 i 50 paralelnih zahtjeva |
| 17–21 s | Python primjer i simulirani odgovor API-ja |
| 21–26 s | Prednosti lokalne infrastrukture |
| 26–30 s | Logotip i kontakt |

## Ručni rad

- **Overview** prikazuje simulirane metrike. Izaberi vremenski raspon i pređi mišem preko linije za vrijednost pojedinačnog uzorka. Pauza zamrzava samo prikaz na ovoj strani.
- **Inference** nudi tri pripremljena primjera. Za pokretanje koristi Run inference ili Ctrl/⌘ + Enter. Primjeri koriste unaprijed pripremljene odgovore. Postoji i nekoliko kratkih probnih upita kao što su `hello` i `ping`.
- **Benchmark** prikazuje pojedinačni test ili svih pet nivoa u nizu. TTFT označava vrijeme do prvog tokena. CSV sadrži zadnji dovršeni rezultat za svaki testirani nivo i oznaku `simulation`.
- **API** prikazuje Python, cURL i JavaScript primjere. Enter u polju poruke ili Send request vraća simulirani JSON. Primjer koda pretpostavlja lokalni servis na portu 8000 s imenom modela `Qwen4-35B-A3B`. Konzola ne šalje taj zahtjev.

## Granice simulacije

Server, GPU, model, HTTP statusi i mjerenja su simulirani. Za objavljivanje stvarnih performansi potrebno je povezati model i telemetriju, ponoviti testove i navesti uslove mjerenja. Poruke i rezultati ostaju u memoriji kartice do osvježavanja.
