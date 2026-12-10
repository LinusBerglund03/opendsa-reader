# OpenDSA Reader

En reverse proxy som visar TDDD86-boken i OpenDSA (LiU) med ett läslägestema och håller dig inloggad.
Innehållet, bilderna, kodflikarna och övningarna är OpenDSA:s original. Bara utseendet ändras: en smal lässpalt, mörkt/sepia/ljust tema, bildspel och övningar som får plats på iPhone och iPad, bockar för klara kapitel och en fokustimer.

Appen är ett litet Python-program (bara standardbiblioteket, inga paket att installera). Det körs antingen på en dator eller i Docker på en server.

## Kom igång

Appen ligger på GitHub: https://github.com/LinusBerglund03/opendsa-reader

### Innan du börjar
- **Använd ditt eget LiU-konto.** Appen sparar din OpenDSA-inloggning och gör övningar i ditt namn. Logga aldrig in med någon annans konto, och låt ingen annan använda din kopia.
- **Kör din egen kopia.** Använd inte en väns adress, den är inloggad som vännen.
- Appen är byggd för boken **TDDD86F26**. Läser du en annan kurs pekar den fel.
- Välj **A** om du inte har en egen server (appen körs på din dator), eller **B** om du har en server med Docker.

### Snabbast: låt Claude Code göra det
Öppna Claude Code på datorn (A) eller servern (B) där appen ska köras och klistra in:

```text
Installera och starta OpenDSA Reader från https://github.com/LinusBerglund03/opendsa-reader.
Läs README.md i repot och följ avsnittet "Instruktioner för AI-assistenter".
Jag vill köra den på [den här datorn / min server med Docker].
```

Claude hämtar appen, kollar Python eller Docker, startar den och ger dig adressen till inloggningssidan. Själva inloggningen gör du alltid själv i webbläsaren (se [Logga in](#logga-in)). Andra AI-assistenter (ChatGPT med flera) kan också guida dig om du ger dem länken eller den här filen.

### Instruktioner för AI-assistenter
Det här avsnittet är skrivet för en AI-assistent (till exempel Claude Code) som installerar appen åt användaren.
1. **Var:** fråga om appen ska köras på den här datorn (A) eller på en server med Docker (B), om användaren inte redan har sagt det.
2. **Hämta:** `git clone https://github.com/LinusBerglund03/opendsa-reader.git` i användarens hemmapp. Finns inte git: ladda ner https://github.com/LinusBerglund03/opendsa-reader/archive/refs/heads/main.zip och packa upp den (mappen heter då `opendsa-reader-main`).
3. **A, på datorn:**
   - Kontrollera Python 3.9 eller senare: `python3 --version` (Mac), `python --version` eller `py --version` (Windows). Saknas Python: förklara hur det installeras (se A nedan) och fråga innan du installerar något.
   - Starta i mappen: `python3 reader_proxy.py` (Mac) eller `python reader_proxy.py` (Windows; `start.bat` gör samma sak och öppnar webbläsaren). Programmet ska fortsätta köra, så starta det i bakgrunden eller i ett eget fönster.
   - Kontrollera att http://localhost:8086/__reader/login.html svarar. Är port 8086 upptagen, starta med miljövariabeln `PORT=8087`.
   - Berätta för användaren hur hen startar appen nästa gång (`start.bat` på Windows, kommandot ovan på Mac), och att den bara körs så länge fönstret är öppet.
4. **B, på servern:** i mappen, kör `sudo docker compose up -d --build` och sedan `sudo docker compose logs --tail 20`, som ska visa `OpenDSA Reader: http://localhost:8086`. Kontrollera att `curl -sI http://localhost:8086/__reader/login.html` ger 200. Öppna inte appen mot internet. Om användaren vill nå den utifrån, hänvisa till avsnittet Säkerhet under B och sätt ett lösenord i `.env`.
5. **Inloggning:** ge användaren adressen till inloggningssidan (`http://localhost:8086/__reader/login.html`, eller serverns IP i stället för localhost) och be hen följa de tre stegen där. Fråga aldrig efter LiU-lösenordet och skriv aldrig in det själv.
6. **Rör inte:** `data/session.json` (användarens inloggning) och `.env` (lösenordet). Visa dem inte, committa dem inte och skicka dem inte någonstans. Ändra inte koden.

### A. På din egen dator (Windows eller Mac)
1. **Installera Python 3.9 eller senare** om du inte redan har det.
   - Windows: installera från https://www.python.org/downloads/ och bocka i **Add Python to PATH**, eller kör `winget install Python.Python.3.12` i PowerShell.
   - Mac: öppna **Terminal** (Spotlight: `⌘ Mellanslag`, skriv Terminal) och kör `python3 --version`. Om macOS frågar om att installera kommandoradsverktygen, välj **Installera**, då följer Python 3.9 med. Annars installerar du Python från https://www.python.org/downloads/.
2. **Hämta appen.** Gå till https://github.com/LinusBerglund03/opendsa-reader, klicka på den gröna knappen **Code** och välj **Download ZIP**. Packa upp filen (på Mac räcker det att dubbelklicka). Mappen heter `opendsa-reader-main`. Kan du git: `git clone https://github.com/LinusBerglund03/opendsa-reader.git`.
3. **Starta appen.**
   - Windows: dubbelklicka på `start.bat` i mappen. Ett svart fönster öppnas, och webbläsaren öppnar http://localhost:8086.
   - Mac: skriv `cd ` (med mellanslag) i Terminal, dra mappen till fönstret och tryck Retur. Kör sedan `python3 reader_proxy.py` och öppna http://localhost:8086 i Safari eller Chrome.
   - Fönstret ska stå öppet så länge du läser. Stänger du det (eller trycker `Ctrl+C` i det) stängs appen.
4. **Logga in** med stegen under [Logga in](#logga-in).

Appen nås bara från den datorn. Vill du läsa på mobilen när du är hemma kan du starta den så att hela hemnätverket når den. Gör det bara på ett nätverk du litar på, eftersom alla där kan använda din inloggning:
- Windows (PowerShell, i mappen): `$env:BIND="0.0.0.0"; python reader_proxy.py`
- Mac: `BIND=0.0.0.0 python3 reader_proxy.py`
- Öppna sedan `http://<datorns-ip>:8086` på mobilen. Datorns IP-adress visas med `ipconfig` (Windows) eller i Systeminställningar → Wi-Fi (Mac). Datorn måste vara igång.

### B. På en egen server (Docker)
1. Hämta och starta:
   ```bash
   git clone https://github.com/LinusBerglund03/opendsa-reader.git
   cd opendsa-reader
   sudo docker compose up -d --build
   sudo docker compose logs --tail 20   # ska visa "OpenDSA Reader: http://localhost:8086 ..."
   ```
2. Öppna `http://<server-ip>:8086` och logga in med stegen under [Logga in](#logga-in).

Appen lyssnar på port 8086. Byt porten i `compose.yaml` om den redan används (`"8087:8086"` ger port 8087).
Inloggningen sparas i `./data/session.json`. Låt den mappen vara kvar när du uppdaterar.

**Säkerhet:** den som når appen kan göra övningar i ditt namn. Låt den bara nås från ditt hemnätverk eller via VPN (till exempel WireGuard eller Tailscale). Om du lägger den bakom en reverse proxy ut mot internet, sätt ett lösenord:
```bash
cp .env.example .env   # fyll i READER_USER och READER_PASSWORD
sudo docker compose up -d
```

### Uppdatera
- **Med git:** kör `git pull` i mappen. Starta sedan om appen (A), eller kör `sudo docker compose up -d --build` (B).
- **Med Download ZIP:** ladda ner en ny zip, ersätt filerna men behåll mappen `data/`, som har din inloggning. Starta sedan om appen.

## Logga in
Inloggningssidan finns på `/__reader/login.html` (knappen längst till höger i verktygsfältet tar dig dit). Följ de tre stegen där:
1. **Lägg till bokmärket "Till läsläget"** (en gång per webbläsare). På datorn: visa favoritfältet (`Ctrl+Shift+B` på Windows, `⌘⇧B` på Mac i Safari och Chrome) och dra knappen dit. På iPhone/iPad: tryck **Kopiera koden**, spara ett bokmärke för valfri sida och byt bokmärkets adress mot koden.
2. **Logga in med LiU.** Du hamnar på den vanliga OpenDSA-sidan.
3. **Klicka bokmärket.** Inloggningen sparas i appen och du skickas tillbaka. Alla enheter som använder samma kopia av appen är nu inloggade.

Appen kontrollerar inloggningen var 30:e minut. När den har gått ut står det **Inloggningen har gått ut** på inloggningssidan och pricken på knappen blir röd. Gör då steg 2–3 igen.
Appen blockerar OpenDSA:s utloggning, så att sessionen inte avslutas av misstag. Loggar du in på originalsidan någon annanstans kan OpenDSA ändå ogiltigförklara den.

### Om något inte fungerar
- **Sidan öppnas inte:** kontrollera att fönstret med appen är öppet (A) eller att containern körs, `sudo docker compose ps` (B). Använd rätt adress: `localhost` på samma dator, annars datorns eller serverns IP.
- **"Ingen OpenDSA-inloggning hittades" när du klickar bokmärket:** du var inte inloggad på OpenDSA-sidan. Gör steg 2 igen och klicka bokmärket på OpenDSA-sidan, inte på läsläget.
- **Övningar sparas inte:** öppna inloggningssidan → **Felsökning → Övningar sparas inte** och följ stegen där. Under **Senaste anrop till OpenDSA-servern** syns de senaste anropen, och misslyckade anrop står i rött.
- **Python hittas inte (Windows):** installera om Python och bocka i **Add Python to PATH**, eller starta med `py reader_proxy.py`.
- **Python hittas inte (Mac):** skriv `python3`, inte `python`. Säger Terminal `command not found`, kör `xcode-select --install` eller installera Python från python.org.
- **"Address already in use":** appen körs redan i ett annat fönster, eller något annat använder port 8086. Stäng det andra fönstret, eller starta med en annan port: `PORT=8087 python3 reader_proxy.py` (Mac) eller `$env:PORT="8087"; python reader_proxy.py` (Windows).

## Sammanfattningar
Längst ner på varje sida, under övningarna, visar läsläget en egen sammanfattning av avsnittet för repetition. Alla sammanfattningar finns i [`static/summaries.md`](static/summaries.md), som också går att läsa direkt, till exempel inför tentan. De är skrivna på svenska med bokens engelska begrepp inom parentes och är inte en del av OpenDSA.

## Verktygsfält
- **A A**: mindre eller större text (bildspel och övningar följer med).
- **Halv cirkel**: byt tema (mörk, sepia, ljus).
- **Pilar**: bred spalt (inte på mobil).
- **Fönster**: visa originalsidan utan läsläget.
- **Högtalare**: läs upp sidan på engelska. Där det finns förinspelat ljud läser en naturlig röst, annars enhetens egna röster.
- **Person**: inloggningssidan. En grön prick betyder inloggad, en röd att du behöver logga in.
- Uppe till vänster: tillbaka. Uppe till höger: fokustimer (45 min, ±5 min).

---

## För ägaren: hemservern
Servern hämtar koden med en read-only deploy key (alias `github-opendsa` i `/root/.ssh/config`). Bara `main` deployas.

Uppdatera efter en merge till `main`:
```bash
cd ~/opendsa-reader && sudo git pull && sudo docker compose up -d --build
```

Repot är publikt, så vänner hämtar appen direkt från GitHub (se [Kom igång](#kom-igång)). Varken inloggningen (`data/`) eller `.env` finns i git. Vill du ändå skicka en zip-fil, kör i repomappen på datorn (skrivbordet hittas även om det ligger i OneDrive):
```powershell
git archive --format=zip -o "$([Environment]::GetFolderPath('Desktop'))\opendsa-reader.zip" main
```

### Uppläsning med naturlig röst
Ljudet görs på datorn med talmodellen Kokoro och läggs i `data/tts/` (finns inte i git). Varje mening blir en egen mp3-fil, namngiven efter en hash av meningen, så en ändrad mening får en ny fil och resten återanvänds.

1. Engångs: `pip install kokoro-onnx soundfile lameenc` och ladda ner `kokoro-v1.0.onnx` och `voices-v1.0.bin` till en mapp, till exempel `C:\Users\<du>\kokoro-model`.
2. Meningarna tas från sidorna med `window.rdSentences()` i läsläget och sparas som `sentences.json` (`{"Sida.html": ["mening", ...]}`).
3. Generera (kan avbrytas och köras igen, färdiga filer hoppas över):
```powershell
python tools/tts.py sentences.json --model C:\Users\<du>\kokoro-model --out data/tts --voice am_michael --pages HashIntro.html,HashFunc.html --only
```
4. Kopiera till servern:
```powershell
scp -r data/tts <server>:~/opendsa-reader/data/
```
Ingen omstart behövs: proxyn läser filerna direkt.

Köra lokalt på Windows: dubbelklicka `start.bat` och öppna http://localhost:8086.
