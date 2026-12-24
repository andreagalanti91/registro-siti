# registro-siti

Pagina riservata, protetta da password. Il repository è pubblico, quindi i dati ci stanno **solo cifrati** e la password non deve mai comparire in file, commit o messaggi.

## Come funziona

- La password nasce nel browser del proprietario, dentro il registro su claude.ai ("Password pagina web"). Non viene salvata da nessuna parte.
- `chiave.json` contiene una chiave pubblica e la chiave privata chiusa dalla password (PBKDF2-SHA256, 1.000.000 giri, AES-256-GCM).
- `dati.bin` e `anteprime.bin` sono cifrati con la chiave pubblica (RSA-OAEP 3072 e AES-256-GCM). Per aggiornarli la password non serve, per leggerli sì.
- `index.html` è di sola lettura. L'originale modificabile è il registro su claude.ai.

## Aggiornare

1. Esportare le schede (`clienti`) e `meta/invii` dal registro in un file `.jsonl` **fuori da questa cartella**.
2. `node strumenti/cifra.mjs dati <file.jsonl> chiave.json .`
3. Solo se cambiano le immagini: `node strumenti/cifra.mjs anteprime <cartella> chiave.json .`
4. Se cambia la pagina: `python3 strumenti/costruisci.py strumenti/registro.html .`

Se cambia la password va sostituito `chiave.json` con `meta/chiave` del registro e vanno rigenerati entrambi i file `.bin`. Le versioni vecchie restano nella cronologia e si aprono ancora con la password vecchia.
