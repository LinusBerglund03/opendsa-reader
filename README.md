# OpenDSA Reader

En reverse proxy som visar TDDD86-boken i OpenDSA med ett läslägestema och håller dig inloggad.
Innehållet, bilderna, kodflikarna och övningarna är OpenDSA:s original. Bara utseendet ändras.

## Köra på hemservern (Docker)
Första gången, på servern:
```bash
git clone https://github.com/LinusBerglund03/opendsa-reader.git
cd opendsa-reader
docker compose up -d --build
docker compose logs -f        # visar "OpenDSA Reader: http://localhost:8086 ..."
```
Repot är privat, så `git clone` behöver en inloggning (till exempel `gh auth login` eller en deploy key).

Uppdatera efter en ändring på `main`:
```bash
cd opendsa-reader && git pull && docker compose up -d --build
```
Öppna sedan `http://<server-ip>:8086`. Inloggningen sparas i `./data/session.json` (chmod 600), som git aldrig rör.

**Säkerhet:** proxyn har din OpenDSA-inloggning, så den som når den kan göra övningar i ditt namn.
Exponera den bara på LAN eller WireGuard. Om du lägger den bakom din reverse proxy, sätt ett lösenord:
```bash
cp .env.example .env   # fyll i READER_USER och READER_PASSWORD
docker compose up -d
```

## Logga in (en gång, sedan bara när den går ut)
1. Öppna `http://<server>:8086/__reader/login.html`, eller klicka **Logga in** i verktygsfältet.
2. Dra **⭐ Till läsläget** till favoritfältet. Det görs en gång per webbläsare.
3. Klicka **Logga in med LiU** och logga in. Du hamnar på den vanliga OpenDSA-sidan.
4. Klicka bokmärket. Inloggningen sparas på servern och gäller sedan för alla enheter.

Servern kontrollerar inloggningen var 30:e minut. Verktygsfältet visar **⚠ Inloggning ute** när den behöver förnyas, och då gör du steg 3–4 igen.
Proxyn blockerar OpenDSA:s utloggning, så sessionen inte dödas av misstag. Om du loggar in på originalsidan någon annanstans kan OpenDSA ändå ogiltigförklara den.

Om bokmärket säger att ingen inloggning hittades visar det vad som finns på sidan. Skicka den texten till Claude.
Det finns också en ruta för att klistra in inloggningen manuellt på login-sidan.

## Köra lokalt på Windows
Dubbelklicka `start.bat` (kräver Python 3.9+) och öppna http://localhost:8086.

## Verktygsfält
**Sepia/Ljus/Mörk** byter tema, **Bredd** växlar spaltbredd, **Original** stänger av temat och **Inloggad ✓** öppnar inloggningsstatus.
