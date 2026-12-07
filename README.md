# OpenDSA Reader

En reverse proxy som visar TDDD86-boken i OpenDSA (LiU) med ett läslägestema och håller dig inloggad.
Innehållet, bilderna, kodflikarna och övningarna är OpenDSA:s original. Bara utseendet ändras: en smal lässpalt, mörkt/sepia/ljust tema, bildspel och övningar som får plats på iPhone och iPad, bockar för klara kapitel och en fokustimer.

Appen är ett litet Python-program (bara standardbiblioteket, inga paket att installera). Det körs antingen på en dator eller i Docker på en server.

## Fått appen av en vän? Börja här

Det här avsnittet är skrivet så att du kan följa det själv eller ge hela filen till en AI-assistent och be den guida dig.

### Innan du börjar
- **Använd ditt eget LiU-konto.** Appen sparar din OpenDSA-inloggning och gör övningar i ditt namn. Logga aldrig in med någon annans konto, och låna inte ut din egen kopia av appen.
- **Kör din egen kopia.** Använd inte vännens adress. Den är inloggad som vännen.
- Appen är byggd för boken **TDDD86F26**. Läser du en annan kurs pekar den fel.
- Du behöver mappen med appen, till exempel en uppackad `opendsa-reader.zip`. Den innehåller ingen inloggning, du loggar in själv i steg 3.

Välj **A** om du inte har en egen server, eller **B** om du har en server med Docker.

### A. På din egen dator (Windows eller Mac)
1. **Installera Python 3.9 eller senare** om du inte redan har det.
   - Windows: installera från https://www.python.org/downloads/ och bocka i **Add Python to PATH**, eller kör `winget install Python.Python.3.12` i PowerShell.
   - Mac: öppna **Terminal** (Spotlight: `⌘ Mellanslag`, skriv Terminal) och kör `python3 --version`. Om macOS frågar om att installera kommandoradsverktygen, välj **Installera**, då följer Python 3.9 med. Annars installerar du Python från https://www.python.org/downloads/.
2. **Starta appen.**
   - Windows: packa upp zip-filen och dubbelklicka på `start.bat`. Ett svart fönster öppnas, och webbläsaren öppnar http://localhost:8086.
   - Mac: dubbelklicka zip-filen i Finder så packas den upp. Skriv `cd ` (med mellanslag) i Terminal, dra mappen `opendsa-reader` till fönstret och tryck Retur. Kör sedan `python3 reader_proxy.py` och öppna http://localhost:8086 i Safari eller Chrome.
   - Fönstret ska stå öppet så länge du läser. Stänger du det (eller trycker `Ctrl+C` i det) stängs appen.
3. **Logga in** med stegen under [Logga in](#logga-in).

Appen nås bara från den datorn. Vill du läsa på mobilen när du är hemma kan du starta den så att hela hemnätverket når den. Gör det bara på ett nätverk du litar på, eftersom alla där kan använda din inloggning:
- Windows (PowerShell, i mappen): `$env:BIND="0.0.0.0"; python reader_proxy.py`
- Mac: `BIND=0.0.0.0 python3 reader_proxy.py`
- Öppna sedan `http://<datorns-ip>:8086` på mobilen. Datorns IP-adress visas med `ipconfig` (Windows) eller i Systeminställningar → Wi-Fi (Mac). Datorn måste vara igång.

### B. På en egen server (Docker)
1. Kopiera mappen till servern, till exempel med `scp opendsa-reader.zip <användare>@<server>:~` och `unzip opendsa-reader.zip -d opendsa-reader` på servern.
2. Starta i mappen:
   ```bash
   cd opendsa-reader
   sudo docker compose up -d --build
   sudo docker compose logs --tail 20   # ska visa "OpenDSA Reader: http://localhost:8086 ..."
   ```
3. Öppna `http://<server-ip>:8086` och logga in med stegen under [Logga in](#logga-in).

Appen lyssnar på port 8086. Byt porten i `compose.yaml` om den redan används (`"8087:8086"` ger port 8087).
Inloggningen sparas i `./data/session.json`. Låt den mappen vara kvar när du uppdaterar.

**Säkerhet:** den som når appen kan göra övningar i ditt namn. Låt den bara nås från ditt hemnätverk eller via VPN (till exempel WireGuard eller Tailscale). Om du lägger den bakom en reverse proxy ut mot internet, sätt ett lösenord:
```bash
cp .env.example .env   # fyll i READER_USER och READER_PASSWORD
sudo docker compose up -d
```

### Uppdatera
Du får en ny zip-fil av vännen. Ersätt filerna men behåll mappen `data/`, som har din inloggning. Starta sedan om: stäng fönstret och starta appen igen som i steg 2 (A), eller kör `sudo docker compose up -d --build` (B).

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

## Verktygsfält
- **A A**: mindre eller större text (bildspel och övningar följer med).
- **Halv cirkel**: byt tema (mörk, sepia, ljus).
- **Pilar**: bred spalt (inte på mobil).
- **Fönster**: visa originalsidan utan läsläget.
- **Person**: inloggningssidan. En grön prick betyder inloggad, en röd att du behöver logga in.
- Uppe till vänster: tillbaka. Uppe till höger: fokustimer (45 min, ±5 min).

---

## För ägaren: hemservern
Servern hämtar koden med en read-only deploy key (alias `github-opendsa` i `/root/.ssh/config`). Bara `main` deployas.

Uppdatera efter en merge till `main`:
```bash
cd ~/opendsa-reader && sudo git pull && sudo docker compose up -d --build
```

Skapa en zip att skicka till en vän, i repomappen på datorn. Varken inloggningen eller `.env` följer med, eftersom git inte har dem:
```powershell
git archive --format=zip -o $HOME\Desktop\opendsa-reader.zip main
```

Köra lokalt på Windows: dubbelklicka `start.bat` och öppna http://localhost:8086.
