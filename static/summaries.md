# Sammanfattningar – TDDD86F26 (OpenDSA)

Egna sammanfattningar av varje avsnitt i boken, skrivna för repetition. Läsläget visar
avsnittets sammanfattning längst ner på sidan, under övningarna. Filen går också att läsa
som den är.

Format: varje avsnitt börjar med `## Sidnamn.html — rubrik`. Raderna under är vanlig text
eller punkter (`- `). `**fet**` och `` `kod` `` fungerar.

## IntroIDA.html — 0.1 Hur systemet används
- Boken är interaktiv: läs texten, stega igenom bildspelen och gör övningarna i ordning.
- Övningar ger poäng först när du är inloggad. En grön bock i innehållsförteckningen betyder att avsnittets övningar är klara.
- Bildspel stegas med pilknapparna. Övningar kan göras om, och ofta finns ledtrådar (hints).

## IntroDSANoSE.html — 1.1 Datastrukturer och algoritmer
- En **datastruktur** organiserar data så att vissa operationer blir effektiva. Valet styrs av vilka operationer som är vanligast och vilka krav som finns på tid och minne.
- Varje datastruktur har **kostnader och fördelar** (tradeoffs): det som går snabbt i en struktur går ofta långsamt i en annan.
- Välj struktur i tre steg: analysera problemet, bestäm vilka grundoperationer som behövs och hur ofta, välj sedan den struktur som klarar dem bäst.
- Viktiga frågor: läggs all data in från början eller under tiden? Tas data bort? Behandlas data i en viss ordning eller slumpvis?

## MathpreIntro.html — 2.1 Matematisk bakgrund
- Kapitlet repeterar matematiken som behövs för algoritmanalys: mängder, logaritmer, summor, rekursionsekvationer, bevistekniker och uppskattningar.
- Det är verktygen för att räkna fram och bevisa hur snabbt en algoritm är.

## SetDef.html — 2.2 Mängder och relationer
- En **mängd** är en samling olika element utan ordning. Grundbegrepp: element (∈), delmängd (⊆), union (∪), snitt (∩), differens (−), kardinalitet |S| och potensmängd (alla delmängder, 2^|S| stycken).
- En **relation** R på S är en mängd ordnade par (a, b). Egenskaper: reflexiv, symmetrisk, antisymmetrisk, transitiv.
- **Ekvivalensrelation**: reflexiv, symmetrisk och transitiv. Den delar upp mängden i ekvivalensklasser (används senare i Union/Find).
- **Partiell ordning**: reflexiv (eller irreflexiv), antisymmetrisk och transitiv, till exempel ⊆ eller ≤. I en total ordning är alla par jämförbara.

## MiscMath.html — 2.3 Diverse notation
- **Golv och tak**: ⌊x⌋ avrundar nedåt och ⌈x⌉ uppåt.
- **Modulo**: n mod m är resten vid heltalsdivision. Används i hashning och cirkulära köer.
- **Fakultet** n! och **permutationer**: n element kan ordnas på n! sätt.
- **Booleska variabler** och logiska operatorer (och, eller, inte) används i villkor och bevis.

## Logarithms.html — 2.4 Logaritmer
- log_b(n) = x betyder att b^x = n. I datavetenskap är basen nästan alltid 2: log n är antalet gånger n kan halveras innan man når 1.
- Räkneregler: log(nm) = log n + log m, log(n/m) = log n − log m, log(n^r) = r·log n, och log_a(n) = log_b(n) / log_b(a).
- Byte av bas ändrar bara en konstant faktor, så basen spelar ingen roll i O-notation.
- Logaritmer dyker upp när problemet halveras i varje steg (binärsökning, balanserade träd) och som log* (itererad logaritm) i Union/Find.

## Summations.html — 2.5 Summor
- Summor beskriver körtiden för loopar: en loop som körs n gånger med kostnad f(i) i varv i kostar Σ f(i).
- Viktiga slutna former: Σ_{i=1}^{n} i = n(n+1)/2 (Θ(n²)), Σ i² = n(n+1)(2n+1)/6 (Θ(n³)), Σ_{i=0}^{n} 2^i = 2^{n+1} − 1, Σ_{i=1}^{log n} n = n·log n.
- Geometrisk summa: Σ_{i=0}^{n} a^i = (a^{n+1} − 1)/(a − 1). Med a < 1 är summan begränsad av en konstant.
- Harmonisk summa: Σ 1/i ≈ ln n.

## RecurrenceIntro.html — 2.6 Rekursionsekvationer
- En **rekursionsekvation** (recurrence) beskriver en funktion med sig själv, till exempel T(n) = T(n−1) + 1 eller T(n) = 2T(n/2) + n, plus ett basfall.
- Lös genom att **expandera** (sätt in uttrycket i sig självt tills ett mönster syns) och sedan summera, eller gissa och bevisa med induktion.
- Vanliga resultat: T(n) = T(n−1) + c ger Θ(n), T(n) = T(n−1) + n ger Θ(n²), T(n) = T(n/2) + c ger Θ(log n), T(n) = 2T(n/2) + n ger Θ(n log n).
- Rekursionsekvationer är standardverktyget för att analysera rekursiva algoritmer.

## Proofs.html — 2.7 Bevistekniker
- **Direkt bevis**: gå steg för steg från antagandena till slutsatsen.
- **Motsägelsebevis**: anta motsatsen och härled något omöjligt.
- **Induktionsbevis**: visa basfallet (oftast n = 0 eller 1), anta att påståendet gäller för n − 1 (induktionsantagande) och visa att det då gäller för n. Stark induktion får anta alla mindre värden.
- Induktion passar för rekursiva algoritmer och rekursiva strukturer (till exempel satser om binära träd).

## Estimation.html — 2.8 Uppskattning
- En snabb överslagsräkning visar om en lösning alls är rimlig innan man bygger den.
- Metod: bestäm vilka storheter som spelar roll, uppskatta dem grovt (storleksordning räcker), räkna och kontrollera att svaret är rimligt.
- Exempel: hur mycket minne eller tid som krävs för n poster, eller hur många operationer per sekund en dator klarar.

## MathpreSumm.html — 2.9 Kapitelfrågor: matematisk bakgrund
- Repetera: mängdoperationer och relationsegenskaper, logaritmregler, de vanliga summorna, att lösa rekursionsekvationer genom expansion samt induktionsbevis.
- Tips: kunna utantill att Σ i = n(n+1)/2 och att halvering ger log n steg.

## AnalChap.html — 3.1 Algoritmanalys: introduktion
- Algoritmanalys uppskattar hur körtid (och minne) växer med indatastorleken n, oberoende av dator och programspråk.
- Målet är att kunna jämföra algoritmer och välja den som skalar bäst för stora indata.

## AnalPrelim.html — 3.2 Problem, algoritmer och program
- Ett **problem** är en uppgift: en avbildning från indata till utdata, utan att säga hur.
- En **algoritm** är en metod som löser problemet. Den måste vara korrekt, bestå av konkreta och entydiga steg, vara ändlig och alltid terminera.
- Ett **program** är en implementation av en algoritm i ett programspråk.
- Ett problem kan ha många algoritmer, och en algoritm kan implementeras som många program.

## AnalIntro.html — 3.3 Jämföra algoritmer
- Att mäta körtid på riktigt (empiriskt) beror på dator, språk och testdata. Analys är mer generell.
- Räkna **grundoperationer** (basic operations), till exempel jämförelser, som en funktion av **indatastorleken** n.
- **Tillväxttakt** (growth rate) är det som avgör för stora n. Vanlig ordning från snabbast: 1, log n, n, n log n, n², n³, 2^n, n!.
- En algoritm med lägre tillväxttakt vinner alltid för tillräckligt stora n, oavsett konstanter.

## AnalCases.html — 3.4 Bästa, värsta och genomsnittliga fall
- För samma n kan olika indata ge olika körtid. Sekventiell sökning: bästa fall 1 jämförelse, värsta n, genomsnitt cirka n/2.
- **Bästa fallet** säger sällan något användbart. **Värsta fallet** ger en garanti och är vanligast att analysera.
- **Genomsnittsfallet** kräver kunskap om hur indata är fördelade och kan vara svårt att räkna ut.
- Välj det fall som spelar roll för tillämpningen, till exempel värsta fall i realtidssystem.

## AnalCompvsAlg.html — 3.5 Snabbare dator eller snabbare algoritm?
- En 10 gånger snabbare dator hjälper mest för algoritmer med låg tillväxttakt.
- Med körtid n klarar du 10 gånger större problem på samma tid. Med n² bara cirka √10 ≈ 3,16 gånger större, och med 2^n bara några få element till.
- Slutsats: en bättre algoritm (lägre tillväxttakt) slår snabbare hårdvara för stora problem.

## AnalAsymptotic.html — 3.6 Asymptotisk analys och övre gränser
- **O-notation** (övre gräns): T(n) är i O(f(n)) om det finns konstanter c > 0 och n₀ så att T(n) ≤ c·f(n) för alla n > n₀.
- O beskriver en klass av funktioner. Ange den snävaste gräns du kan bevisa.
- **Förenklingsregler**: transitivitet (om f ∈ O(g) och g ∈ O(h) är f ∈ O(h)); konstanter försvinner (k·f ∈ O(f)); summa ger maximum (f + g ∈ O(max)); produkt ger produkt.
- Behåll bara den dominerande termen: 3n² + 5n + 7 ∈ O(n²).

## AnalLower.html — 3.7 Undre gränser och Θ-notation
- **Ω-notation** (undre gräns): T(n) ∈ Ω(g(n)) om T(n) ≥ c·g(n) för alla n > n₀.
- **Θ-notation**: T(n) ∈ Θ(g(n)) om T(n) är både O(g(n)) och Ω(g(n)). Då är tillväxttakten känd exakt.
- Klassificera funktioner med gränsvärdet av f(n)/g(n) när n → ∞: oändligt betyder f ∈ Ω(g), noll betyder f ∈ O(g), en positiv konstant betyder f ∈ Θ(g).
- Använd Θ när den är känd. O och Ω gäller för ett visst fall (bästa, värsta eller genomsnitt), inte för algoritmen i allmänhet.

## AnalProgram.html — 3.8 Beräkna ett programs körtid
- Tilldelning och andra enkla satser kostar Θ(1).
- En **loop** kostar antalet varv gånger kostnaden för kroppen. Nästlade loopar ger en summa: två loopar till n ger Θ(n²), men en inre loop till i ger Σ i = Θ(n²) också.
- En loop där variabeln dubbleras (k *= 2) går log n varv.
- **if**: kostnaden för villkoret plus den dyraste grenen (värsta fall). **Funktionsanrop**: kostnaden för funktionen.
- **Rekursion**: ställ upp en rekursionsekvation. Binärsökning ger T(n) = T(n/2) + 1, alltså Θ(log n). Sekventiell sökning är Θ(n) men kräver ingen sortering.

## AnalProblem.html — 3.9 Analysera problem
- Ett **problems** övre gräns är den bästa kända algoritmens kostnad. Dess undre gräns är det som **alla** algoritmer för problemet måste kosta.
- Exempel: att hitta största värdet i en osorterad lista kräver att varje element granskas, alltså Ω(n). En algoritm med Θ(n) är då optimal.
- När övre och undre gräns möts är problemet löst asymptotiskt: ingen algoritm kan bli bättre än en konstant faktor.
- Sortering med jämförelser har undre gränsen Ω(n log n).

## AnalMisunderstanding.html — 3.10 Vanliga missförstånd
- Övre/undre gräns och bästa/värsta fall är olika saker: man kan ange O, Ω och Θ för vart och ett av fallen.
- Bästa fall är inte "när n är litet". Det gäller alltid för ett godtyckligt stort n, med den gynnsammaste indatan.
- Skilj på kostnaden för en **algoritm** och för ett **problem**.
- En gräns ska vara så snäv som möjligt: att säga att sekventiell sökning är O(n³) är sant men oanvändbart.

## AmortAnal.html — 3.11 Amorterad analys
- **Amorterad analys** ser på den totala kostnaden för en följd av operationer i stället för det värsta fallet för en enskild operation.
- Exempel: en dynamisk array som dubblerar sin storlek när den blir full. Enstaka insättningar kostar Θ(n), men n insättningar kostar totalt Θ(n), alltså Θ(1) per operation i snitt.
- Till skillnad från genomsnittsfallet bygger amorterad kostnad inte på antaganden om indata. Den är en garanti för hela följden.

## AnalMultiple.html — 3.12 Flera parametrar
- Ibland beror körtiden på flera storheter, till exempel antal bildpunkter P och antal färger C.
- Analysera med alla parametrar, till exempel Θ(P + C log C), i stället för att slå ihop dem till ett n. Annars kan resultatet bli missvisande.

## AnalSpace.html — 3.13 Minnesgränser
- Samma asymptotiska verktyg (O, Ω, Θ) används för minne som för tid.
- En array med n element tar Θ(n). En länkad lista tar också Θ(n), plus overhead för pekare.
- **Tid–minne-avvägning** (space/time tradeoff): mer minne kan ge snabbare algoritmer, till exempel uppslagstabeller eller förberäknade värden.
- Diskbaserade program styrs ofta av antalet diskaccesser snarare än av beräkningarna.

## AnalTuning.html — 3.14 Kodoptimering och empirisk analys
- **Kodoptimering** (code tuning) förbättrar konstanter, inte tillväxttakten. Börja med att välja rätt algoritm.
- Mät var tiden faktiskt går (profilering) innan du optimerar. Oftast är det en liten del av koden.
- **Empirisk analys**: kör programmet på indata av växande storlek och jämför körtiderna mot den förväntade tillväxten. Var noga med rättvisa jämförelser.

## AlgAnalSummCS2.html — 3.15 Sammanfattande övningar: algoritmanalys (CS2)
- Repetera: tillväxtordningen 1 < log n < n < n log n < n² < 2^n, definitionerna av O, Ω och Θ samt förenklingsreglerna.
- Öva på att läsa av körtiden för loopar: enkel loop Θ(n), nästlade loopar Θ(n²), halverande loop Θ(log n).
- Skilj mellan bästa, värsta och genomsnittligt fall.

## AlgAnalSummCS3.html — 3.16 Sammanfattande övningar: algoritmanalys (CS3)
- Fördjupning: rekursionsekvationer för rekursiva algoritmer, gränsvärdesregeln för att klassificera funktioner, och skillnaden mellan problem- och algoritmgränser.
- Kom ihåg amorterad analys och analys med flera parametrar.

## ADT.html — 4.1 Abstrakta datatyper
- En **abstrakt datatyp** (ADT) beskriver en typ genom dess operationer och deras betydelse, inte genom hur den lagras.
- En **datastruktur** är implementationen av en ADT. Samma ADT kan implementeras på flera sätt.
- **Inkapsling**: användaren ser bara gränssnittet, så implementationen kan bytas utan att resten av programmet ändras.
- I C++ motsvaras gränssnittet ofta av en abstrakt klass och implementationerna av subklasser.

## ListIntro.html — 4.2 Listor: introduktion
- En **lista** är en ändlig, ordnad följd av element. Varje element har en position.
- Kapitlet bygger upp listor, stackar och köer och jämför array-baserade och länkade implementationer.

## ListADT.html — 4.3 List-ADT:n
- Listan har ett **aktuellt läge** (current position) mellan element. Operationer utgår från det: insert, append, remove, moveToStart, moveToEnd, prev, next, length, currPos, moveToPos, getValue.
- Notation: ⟨20, 23 | 12, 15⟩ betyder att markören står före 12.
- Med ADT:n kan man skriva algoritmer, till exempel att söka efter ett värde, utan att veta hur listan lagras.

## ListArray.html — 4.4 Array-baserad lista
- Elementen ligger i en array i ordning, med `listSize` och `curr` som index.
- **insert** och **remove** i aktuellt läge måste flytta alla efterföljande element: Θ(n) i värsta och genomsnittligt fall.
- **append** (sist) är Θ(1). Direkt åtkomst till position i (moveToPos, getValue) är Θ(1).
- Arrayen har en fast maxstorlek som måste väljas i förväg (eller dubblas vid behov).

## ListLinked.html — 4.5 Länkade listor
- Varje **nod** (link) innehåller ett element och en pekare till nästa nod. Listan har `head`, `tail` och `curr`.
- En **huvudnod** (header node) utan data först i listan tar bort specialfall för tom lista och första position.
- `curr` pekar på noden **före** aktuellt element, så insert och remove kan länka om i Θ(1).
- **prev** och moveToPos(i) kräver att man går från början: Θ(n).
- Remove länkar förbi noden: `curr->next = curr->next->next`. Glöm inte att uppdatera `tail` när sista noden tas bort.

## ListAnalysis.html — 4.6 Jämförelse av listimplementationer
- **Minne**: arrayen tar plats för maxstorleken direkt men har ingen overhead per element. Den länkade listan tar plats bara för de element som finns, men varje nod har en extra pekare.
- Brytpunkt: länkad lista sparar minne när n > D·E/(P + E), där D är arrayens maxstorlek, E elementstorleken och P pekarstorleken.
- **Tid**: arrayen har Θ(1) direktåtkomst och prev men Θ(n) insert/remove. Den länkade listan har Θ(1) insert/remove i aktuellt läge men Θ(n) prev och positionsåtkomst.
- Välj array om storleken är känd och åtkomst sker på position. Välj länkad lista om storleken varierar och man ofta sätter in och tar bort.

## ListDouble.html — 4.7 Dubbellänkade listor
- Varje nod har pekare både till nästa och föregående nod. Då blir **prev** Θ(1).
- Huvudnod och svansnod (header och tailer) tar bort specialfall i insert, append och remove.
- Kostnaden är en extra pekare per nod. Vid insert och remove måste fyra pekare uppdateras i rätt ordning.
- Det finns ett trick för att lagra båda pekarna i ett fält (XOR), men det gör koden svårläst.

## ListElement.html — 4.8 Implementera listelement
- Listan kan lagra värdena själva eller **pekare** till posterna. Pekare sparar minne och tid när posterna är stora eller delas.
- En **homogen** lista har element av samma typ. I C++ används mallar (templates) för typsäkerhet.
- **Borttagning av element**: när listan lagrar pekare måste man bestämma vem som äger posten och frigör minnet. Annars uppstår minnesläckor eller hängande pekare.

## StackArray.html — 4.9 Stackar
- En **stack** är LIFO (sist in, först ut). Operationer: push, pop, topValue, length.
- **Array-baserad stack**: låt toppen vara slutet av arrayen, så blir push och pop Θ(1). Med toppen först skulle varje operation flytta alla element.
- `top` anger första lediga plats (eller antalet element). Pop på tom stack och push på full stack är fel som måste hanteras.

## StackLinked.html — 4.10 Länkade stackar
- Toppen är listans första nod. Push lägger in en ny nod först och pop tar bort den första. Båda är Θ(1). Ingen huvudnod behövs.
- **Jämförelse**: båda implementationerna har Θ(1) för alla operationer. Arrayen har fast maxstorlek men ingen pekaroverhead. Den länkade stacken växer fritt men har en pekare per element.
- Två stackar kan dela en array genom att växa från var sin ände.

## StackRecur.html — 4.11 Implementera rekursion
- Rekursion implementeras med en **anropsstack**: varje anrop lägger en aktiveringspost (parametrar, lokala variabler, återhoppsadress) på stacken.
- Alla rekursiva algoritmer kan skrivas om iterativt med en egen stack. Det kan spara minne och tid, men koden blir ofta svårare.
- Djup rekursion kan fylla stacken (stack overflow).

## Queue.html — 4.12 Köer
- En **kö** är FIFO (först in, först ut). Operationer: enqueue (sist), dequeue (först), frontValue, length.
- En naiv array-kö måste flytta alla element vid dequeue eller enqueue, vilket blir Θ(n).
- **Cirkulär kö**: `front` och `rear` flyttas framåt modulo arrayens storlek, så att båda operationerna blir Θ(1).
- För att skilja tom kö från full kö har arrayen en extra plats (storlek n + 1), eller så sparas antalet element.

## QueueLinked.html — 4.13 Länkade köer
- `front` pekar på första noden (ofta en huvudnod) och `rear` på sista. Enqueue lägger till efter rear och dequeue tar bort första riktiga noden. Båda är Θ(1).
- Specialfall: när sista elementet tas bort måste `rear` återställas.
- **Jämförelse**: samma som för stackar. Båda är Θ(1). Arrayen har fast storlek, den länkade har pekaroverhead.

## ListSumm.html — 4.14 Sammanfattande övningar: linjära strukturer
- Repetera kostnaderna: array-lista har Θ(1) åtkomst men Θ(n) insert/remove. Länkad lista har Θ(1) insert/remove i aktuellt läge men Θ(n) prev (Θ(1) om den är dubbellänkad).
- Stack (LIFO) och kö (FIFO) är Θ(1) i båda implementationerna. Kom ihåg den cirkulära kön och hur tom och full skiljs åt.
- Kunna rita pekarna steg för steg vid insert och remove.

## DesignAltList.html — 5.1 Alternativa list-ADT:er
- Det finns flera rimliga gränssnitt för listor: med aktuellt läge (som i boken), med positionsindex, eller med iteratorer (som i C++ STL).
- Valet påverkar både hur bekvämt gränssnittet är och vad som blir effektivt i olika implementationer.

## Comparison.html — 5.2 Jämföra poster
- För att sortera och söka måste poster kunna jämföras. Oftast jämförs en **nyckel** (key) i posten, inte hela posten.
- Lösningar: överlagra jämförelseoperatorer, skicka med en jämförelsefunktion (comparator), eller lagra nyckel–värde-par.
- En jämförare gör att samma datastruktur kan sortera på olika nycklar.

## Dictionary.html — 5.3 Dictionary-ADT:n
- En **dictionary** lagrar poster som söks fram med en nyckel. Operationer: insert, remove (med nyckel), find, removeAny, size, clear.
- Nycklar bör vara jämförbara och ofta unika.
- Implementationer: osorterad lista (insert Θ(1), find Θ(n)), sorterad array (find Θ(log n) med binärsökning, insert Θ(n)), BST och hashtabell (senare kapitel).

## BinaryTreeIntro.html — 6.1 Binära träd: introduktion
- Träd ger snabb sökning, insättning och borttagning: med ett balanserat träd blir de Θ(log n), jämfört med Θ(n) för listor.
- Kapitlet går igenom binära träd, traverseringar, binära sökträd, heapar och Huffmankodning.

## BinaryTree.html — 6.2 Binära träd: definitioner
- Ett **binärt träd** är tomt eller består av en rot med ett vänster och ett höger delträd, som också är binära träd.
- Begrepp: barn, förälder, löv (inga barn), inre nod, väg, **djup** (antal kanter från roten), **höjd** (största djup + 1 i boken), nivå.
- **Fullt** binärt träd (full): varje nod är ett löv eller har exakt två barn.
- **Komplett** binärt träd (complete): alla nivåer är fyllda utom möjligen den sista, som fylls från vänster.

## RecursiveDS.html — 6.3 Binärt träd som rekursiv datastruktur
- Ett binärt träd definieras rekursivt (rot + två delträd), och därför skrivs de flesta trädalgoritmer rekursivt.
- Mönster: hantera det tomma trädet som basfall, gör något med roten och anropa rekursivt på vänster och höger delträd.

## BinaryTreeFullThm.html — 6.4 Satsen om fulla binära träd
- **Satsen**: ett icke-tomt fullt binärt träd har exakt ett löv mer än det har inre noder.
- **Följdsats**: ett icke-tomt binärt träd med n noder har n + 1 tomma delträd (null-pekare).
- Bevisas med induktion. Används för att räkna ut minnesåtgång, till exempel hur stor andel av pekarna som är null.

## BinaryTreeTraversal.html — 6.5 Traversering av binära träd
- En **traversering** besöker varje nod exakt en gång: Θ(n).
- **Preorder**: rot, vänster, höger. **Postorder**: vänster, höger, rot. **Inorder**: vänster, rot, höger.
- Inorder i ett binärt sökträd ger värdena i sorterad ordning. Postorder passar när barnen ska hanteras före föräldern (till exempel att frigöra minne).
- Implementeras enklast rekursivt med kontroll av tomt träd som basfall.

## WritingTraversals.html — 6.6 Skriva trädtraverseringar
- **Basfall**: kontrollera om (del)trädet är tomt innan du gör något. Det är enklare och säkrare än att kontrollera varje barn före anropet.
- **Rekursivt anrop**: anropa på vänster och höger barn och kombinera resultaten, till exempel antal noder = 1 + count(vänster) + count(höger).
- Låt funktionen returnera ett värde i stället för att ändra globala variabler.

## BinaryTreeImpl.html — 6.7 Implementera noder i binära träd
- En nod har ett värde (eller nyckel och värde) och pekare till vänster och höger barn.
- Löv och inre noder kan implementeras olika (till exempel i uttrycksträd): inre noder har operatorer, löv har operander. Det görs med arv eller en flagga.
- Varianter: föräldrapekare, eller separata klasser för löv och inre noder för att spara minne.

## Composite.html — 6.8 Uttrycksträd med Composite-mönstret
- I **Composite**-mönstret har löv och inre noder ett gemensamt gränssnitt, och varje nodtyp implementerar själv operationer som traversering eller beräkning.
- Alternativet är att traverseringen kontrollerar nodtypen. Composite gör det lättare att lägga till nya nodtyper, medan det andra gör det lättare att lägga till nya operationer.
- Exempel: ett uttrycksträd där en inre nod beräknar sitt värde från barnen.

## BinaryTreeNodeSpace.html — 6.9 Minnesbehov för binära träd
- **Overhead** är minne för pekare i stället för data. Med två pekare per nod är ungefär hälften av pekarna null (enligt satsen om fulla binära träd).
- Overheadandelen beror på storleken på data jämfört med pekare: 2P/(2P + D) per nod.
- Att låta löven sakna barnpekare (separata nodtyper) minskar overheaden kraftigt.

## BST.html — 6.10 Binära sökträd
- **BST-egenskapen**: alla nycklar i vänster delträd är mindre än roten, och alla i höger är större eller lika.
- **Sökning**: jämför med roten och gå åt vänster eller höger. Kostnad Θ(djup).
- **Insättning**: sök tills ett tomt delträd nås och lägg in den nya noden där som ett löv.
- **Borttagning**: ett löv tas bort direkt, en nod med ett barn ersätts av barnet, och en nod med två barn får värdet från minsta noden i höger delträd (eller största i vänster), som sedan tas bort.
- **Analys**: balanserat träd ger Θ(log n) per operation. Insättning i sorterad ordning ger ett träd som en lista, alltså Θ(n). Inorder ger sorterad utskrift.

## BSTDict.html — 6.11 Dictionary med BST
- En BST implementerar dictionary-ADT:n: insert, find och remove blir Θ(log n) i genomsnitt för ett balanserat träd.
- Fördel jämfört med hashtabell: nycklarna kan gås igenom i sorterad ordning, och intervallsökningar fungerar.
- Nackdel: dålig balans ger Θ(n) i värsta fall.

## CompleteTree.html — 6.12 Komplett binärt träd i en array
- Ett komplett binärt träd kan lagras i en array utan pekare. Noderna läggs nivå för nivå.
- Med index från 0: föräldern till r är (r − 1)/2, vänster barn 2r + 1 och höger barn 2r + 2. Syskon är r − 1 eller r + 1.
- Det sparar allt pekarminne och används för heapar.

## Heaps.html — 6.13 Heapar och prioritetsköer
- En **heap** är ett komplett binärt träd (i en array) med **heap-egenskapen**: i en max-heap är varje nod större än eller lika med sina barn. Roten är alltså störst.
- **Insert**: lägg sist och låt elementet "sila upp" (byt med föräldern) så länge det är större: Θ(log n).
- **removeMax**: ta roten, flytta sista elementet till roten och låt det "sila ner" (siftdown) mot det största barnet: Θ(log n).
- **buildHeap**: kör siftdown från sista inre noden bakåt till roten. Det kostar bara **Θ(n)**, eftersom de flesta noder ligger långt ner.
- En heap implementerar en **prioritetskö**. Den är inte sorterad och inte bra för att söka efter godtyckliga värden.

## Huffman.html — 6.14 Huffmankodning
- **Huffmankodning** ger tecken koder med variabel längd: vanliga tecken får korta koder. Koderna är **prefixfria**, ingen kod är början på en annan.
- **Bygga trädet**: varje tecken är ett löv med sin frekvens. Slå upprepade gånger ihop de två träd som har lägst vikt till ett nytt träd (använd en min-heap).
- **Kod**: vänster gren 0, höger gren 1. Koden är vägen från roten till lövet.
- **Avkodning**: läs bitar och gå i trädet från roten tills ett löv nås, och börja sedan om från roten.
- Förväntad kodlängd = Σ (frekvens × kodlängd). Huffman är optimal bland prefixkoder, men vinsten beror på hur ojämn frekvensfördelningen är.

## TreeTrie.html — 6.15 Träd och trie
- I ett BST styrs formen av insättningsordningen. En **trie** delar i stället upp **nyckelrymden** på fasta punkter (till exempel bit för bit eller bokstav för bokstav).
- Huffmanträdet är ett exempel på en trie, och binära tries används för heltal och strängar.
- En tries form beror på vilka nycklar som finns, inte på ordningen de sattes in.

## HuffProof.html — 6.16 Bevis att Huffmankodning är optimal
- Två lemman: de två tecknen med lägst frekvens kan alltid vara syskon längst ner i ett optimalt träd, och att slå ihop dem ger ett mindre problem med samma struktur.
- Med induktion på antalet tecken följer att Huffmans giriga metod ger minsta möjliga viktade väglängd.

## BinaryChapSumm.html — 6.17 Sammanfattning: binära träd
- Repetera: fullt och komplett träd, satsen om fulla binära träd, de tre traverseringarna, BST-operationerna och deras kostnad (Θ(log n) balanserat, Θ(n) i värsta fall).
- Heap: array-lagring, siftup och siftdown, buildHeap Θ(n). Huffman: bygg med min-heap och avkoda via trädet.

## BalancedTree.html — 7.1 Balanserade träd
- Ett vanligt BST kan bli obalanserat och få Θ(n) operationer. Ett **balanserat träd** håller höjden på Θ(log n).
- Två angreppssätt: ändra strukturen så att balansen alltid hålls (AVL, 2-3-träd, B-träd), eller balansera om löpande så att den amorterade kostnaden blir låg (splayträd).

## AVL.html — 7.2 AVL-träd
- I ett **AVL-träd** skiljer sig höjderna på vänster och höger delträd med högst 1 för varje nod. Därför är höjden Θ(log n).
- Efter insättning eller borttagning kontrolleras balansen på vägen upp mot roten. Obalans rättas med **rotationer**.
- Fyra fall: enkelrotation när obalansen ligger "utåt" (vänster–vänster eller höger–höger), dubbelrotation när den ligger "inåt" (vänster–höger eller höger–vänster).
- Alla operationer blir Θ(log n) i värsta fall.

## Splay.html — 7.3 Splayträd
- Ett **splayträd** flyttar varje nod som söks eller sätts in till roten med en serie rotationer (splaying: zig, zig-zig, zig-zag).
- Ingen balansinformation lagras. En enskild operation kan kosta Θ(n), men en följd av m operationer kostar O(m log n), alltså **amorterat** Θ(log n).
- Noder som används ofta hamnar nära roten, vilket passar när vissa nycklar efterfrågas mycket oftare än andra.

## GenTreeIntro.html — 8.1 Allmänna träd
- I ett **allmänt träd** kan varje nod ha godtyckligt många barn.
- ADT för noder: value, leftmostChild, rightSibling (och parent). Varje nod har alltså pekare till första barnet och nästa syskon.
- **Traversering**: preorder (roten först, sedan barnen från vänster) och postorder (barnen först). Inorder är inte väldefinierad.
- Varje allmänt träd kan representeras som ett binärt träd: vänster pekare till första barnet, höger pekare till nästa syskon.

## UnionFind.html — 8.2 Union/Find och föräldrapekare
- **Föräldrapekarträd**: varje nod lagrar bara en pekare till sin förälder (i en array). Det räcker för att svara på frågan om två noder tillhör samma träd.
- **Union/Find** hanterar **ekvivalensklasser** (disjunkta mängder): FIND går till roten, UNION gör en rot till barn till en annan.
- **Viktad union** (weighted union): häng det mindre trädet under det större. Höjden blir då högst log n.
- **Vägkomprimering** (path compression): låt alla noder på vägen peka direkt på roten vid FIND.
- Tillsammans blir kostnaden nästan konstant per operation (Θ(log* n) amorterat). Används i Kruskals algoritm.

## SequentialRep.html — 8.3 Sekventiella trädrepresentationer
- Ett träd kan lagras som en sekvens, till exempel för att spara på disk, och sedan återskapas.
- Binärt träd: lista noderna i preorder och markera tomma delträd (till exempel med /).
- **Alternativ**: markera i stället för varje nod om den är ett löv eller en inre nod (en bit per nod), vilket fungerar för fulla binära träd.
- **Bitvektor**: bara strukturen lagras som bitar.
- **Allmänna träd**: markera slutet på varje nods barnlista (till exempel med en parentes eller ett specialtecken).
- Nackdel: man kan inte hoppa till en viss nod utan att läsa sekvensen från början.

## IndexIntro.html — 9.1 Indexering: introduktion
- Ett **index** är en struktur som pekar ut posternas platser i en (ofta diskbaserad) fil utifrån en nyckel, utan att posterna själva flyttas.
- **Primärnyckel** är unik. **Sekundärnyckel** kan ha många poster per nyckel.
- Målet med diskindex är att minimera antalet **diskaccesser**, som kostar mycket mer än beräkningar i minnet.

## LinearIndexing.html — 9.2 Linjärt index
- Ett **linjärt index** är en sorterad lista med par (nyckel, pekare till posten). Sökningen sker med binärsökning.
- Fungerar bra när indexet ryms i minnet. Annars kan ett andra index på första nivån (en post per diskblock) användas.
- Nackdel: insättning och borttagning kräver att indexet sorteras om eller att element flyttas, vilket blir dyrt för stora och föränderliga filer.
- Sekundärindex kan peka på primärnyckeln i stället för direkt på posten, eller använda en lista av poster per nyckel.

## ISAM.html — 9.3 ISAM
- **ISAM** (Indexed Sequential Access Method) lagrar posterna sorterade per cylinder på disken. Ett index i minnet pekar ut cylindern och ett index på cylindern pekar ut blocket.
- Nya poster läggs i ett **överflödesområde** (overflow). När det växer blir sökningarna långsamma och filen måste byggas om.
- ISAM passar för filer som sällan ändras och föregick B-trädet.

## TreeIndexing.html — 9.4 Trädbaserad indexering
- Ett vanligt BST passar dåligt på disk: det kan bli obalanserat och varje nod kan ligga på olika diskblock, så sökvägen kostar många diskaccesser.
- Lösningen är ett balanserat träd där varje nod fyller ett helt diskblock och har många barn. Då blir trädet grunt och varje steg kostar en diskaccess.
- Det leder till 2-3-träd och B-träd.

## TwoThreeTree.html — 9.5 2-3-träd
- I ett **2-3-träd** har varje inre nod två eller tre barn (en eller två nycklar), och **alla löv ligger på samma djup**. Trädet är alltså alltid balanserat.
- **Sökning**: jämför med nodens en eller två nycklar och välj rätt barn: Θ(log n).
- **Insättning**: sätt in i rätt löv. Blir lövet fullt (tre nycklar) delas det i två och mittnyckeln flyttas upp till föräldern (promotion). Det kan fortsätta ända upp till roten, och då växer trädet på höjden.
- **Borttagning**: lån av ett syskon eller slå ihop noder. Trädet krymper från roten.

## BTree.html — 9.6 B-träd
- Ett **B-träd** av ordning m generaliserar 2-3-trädet: varje nod har upp till m barn, alla utom roten är minst halvfulla, och alla löv ligger på samma djup.
- En nod motsvarar ett diskblock. Med stort m blir trädet mycket grunt, så få diskaccesser behövs.
- **B+-träd**: alla poster ligger i löven, och de inre noderna innehåller bara nycklar för att styra sökningen. Löven är länkade, vilket ger snabb sekventiell genomgång och intervallsökning.
- **Analys**: sökning, insättning och borttagning kostar Θ(log_m n) diskaccesser. Översta nivåerna kan dessutom ligga i minnet (cache).

## IndexingSumm.html — 9.7 Sammanfattande övningar: indexering
- Repetera: linjärt index (binärsökning, dyrt att uppdatera), ISAM (cylinder- och överflödesområden), 2-3-träd (delning och promotion, alla löv på samma djup) samt B- och B+-träd (noder = diskblock, minst halvfulla).

## HashIntro.html — 10.1 Hashning: introduktion
- **Hashning** placerar en post på en plats i en tabell som räknas ut från nyckeln med en **hashfunktion** h(K). Sökning, insättning och borttagning blir Θ(1) i genomsnitt.
- En **kollision** uppstår när två nycklar får samma plats. Den måste lösas med öppen hashning (kedjor) eller sluten hashning (sondering).
- Hashning passar för exakt nyckelsökning, men inte för intervallsökning, sorterad genomgång eller att hitta minsta eller största nyckel.

## HashFunc.html — 10.2 Principer för hashfunktioner
- En bra hashfunktion sprider nycklarna jämnt över tabellen och är snabb att räkna ut.
- Den ska bero på **hela** nyckeln. Annars kan många nycklar som bara skiljer sig i ignorerade delar kollidera.
- Verkliga nycklar är sällan jämnt fördelade, så funktionen bör tåla mönster i nycklarna.
- Tabellstorleken M väljs ofta som ett primtal när man använder modulo.

## HashFuncExamp.html — 10.3 Exempel på hashfunktioner
- **Mod-funktion**: h(K) = K mod M. Enkel, men använder bara de lägsta siffrorna om M är en tiopotens eller tvåpotens.
- **Binning**: dela upp nyckelintervallet i lika stora fack. Känslig för ojämn fördelning.
- **Mid-square**: kvadrera nyckeln och ta mittsiffrorna, som beror på alla siffror i nyckeln.
- **Strängar**: summera teckenkoderna mod M (enkelt men dåligt: ordningen spelar ingen roll), eller använd **folding**, där strängen delas i block om till exempel fyra tecken som tolkas som heltal och summeras.

## OpenHash.html — 10.4 Öppen hashning
- **Öppen hashning** (separate chaining): varje plats i tabellen har en länkad lista med alla poster som hashar dit.
- Kostnaden beror på **fyllnadsgraden** α = N/M (antal poster per plats). Med jämn spridning tar sökningen Θ(1 + α).
- Enkel att implementera och tål α > 1, men har pekaroverhead och passar sämre på disk.

## BucketHash.html — 10.5 Bucket-hashning
- Tabellen delas i **hinkar** (buckets) med flera platser vardera. En nyckel hashas till en hink och läggs på första lediga plats i den.
- Om hinken är full går posten till ett gemensamt **överflödesområde**.
- **Alternativ**: hasha till en plats och sök framåt i samma hink. Passar diskfiler där en hink motsvarar ett block.

## HashCSimple.html — 10.6 Kollisionshantering
- **Sluten hashning** (open addressing): alla poster ligger i själva tabellen. Vid kollision följs en **sonderingssekvens** p(K, i) till nästa lediga plats.
- **Linjär sondering**: prova nästa plats (h(K) + i) mod M.
- **Problemet**: primär klustring (primary clustering). Upptagna platser klumpar ihop sig, och nya nycklar som hamnar i klustret förlänger det. Platsen direkt efter ett kluster har mycket större chans att fyllas.

## HashCImproved.html — 10.7 Förbättrad kollisionshantering
- **Linjär sondering med steg c**: (h(K) + c·i) mod M. Kräver att c och M saknar gemensamma faktorer, och klustringen kvarstår.
- **Pseudoslumpmässig sondering**: hoppa enligt en fast slumpföljd. Tar bort primär klustring.
- **Kvadratisk sondering**: (h(K) + i²) mod M. Tar bort primär klustring, men alla platser nås inte alltid.
- **Sekundär klustring**: nycklar med samma hemposition följer samma sonderingssekvens.
- **Dubbelhashning**: stegets längd ges av en andra hashfunktion h₂(K), vilket tar bort även sekundär klustring. h₂(K) får aldrig vara 0 och bör sakna gemensamma faktorer med M.

## HashAnal.html — 10.8 Analys av sluten hashning
- Kostnaden beror på fyllnadsgraden α = N/M. Med bra sondering är förväntat antal sonderingar vid insättning ungefär 1/(1 − α).
- Kostnaden ökar långsamt upp till cirka α = 0,5 och sedan snabbt. Håll därför tabellen högst ungefär halvfull, eller gör den större och hasha om alla poster (rehashing).
- Linjär sondering blir sämre än idealet på grund av klustringen.

## HashDel.html — 10.9 Borttagning
- I sluten hashning kan en post inte bara tas bort: då bryts sonderingskedjan och senare poster i samma kedja hittas inte.
- Lösning: markera platsen med en **gravsten** (tombstone). Sökningar fortsätter förbi den och insättningar får återanvända platsen.
- Många gravstenar gör sökningarna längre. Bygg därför om tabellen ibland.

## HashSumm.html — 10.10 Sammanfattande övningar: hashning
- Repetera: hashfunktioner (mod, mid-square, folding), öppen hashning med kedjor, sluten hashning med linjär och kvadratisk sondering samt dubbelhashning, primär och sekundär klustring, fyllnadsgrad α och gravstenar vid borttagning.
- Öva på att sätta in nycklar för hand och följa sonderingssekvensen.

## InSort.html — 11.1 Sortering: introduktion
- Sortering är en av de mest studerade uppgifterna: den används överallt och är ett bra exempel för att jämföra algoritmer.
- Kapitlet går från enkla Θ(n²)-algoritmer till snabba Θ(n log n)-algoritmer, specialsortering som slår den gränsen för vissa nycklar, samt en undre gräns för jämförelsebaserad sortering.

## SortNotation.html — 11.2 Begrepp och notation för sortering
- Poster sorteras efter en **nyckel** i ökande ordning. Kostnaden mäts i antalet **jämförelser** och **byten** (swaps).
- En **stabil** sortering behåller den inbördes ordningen mellan poster med samma nyckel.
- **In-place** betyder att algoritmen bara använder en konstant mängd extra minne.
- Algoritmerna analyseras i bästa, värsta och genomsnittligt fall.

## InsertionSort.html — 11.3 Insertionsortering
- Gå igenom arrayen från vänster. Varje nytt element "sjunker" bakåt genom den sorterade delen tills det hamnar rätt (byt med föregående så länge det är mindre).
- **Analys**: värsta fall (omvänt sorterad) Θ(n²), genomsnitt Θ(n²), bästa fall (redan sorterad) **Θ(n)**.
- Antalet byten är lika med antalet **inversioner** (par i fel ordning).
- Stabil och in-place. Mycket snabb för små eller nästan sorterade arrayer, och används därför inuti snabbare algoritmer.

## BubbleSort.html — 11.4 Bubbelsortering
- Gå upprepade gånger igenom arrayen och byt intilliggande par i fel ordning. Efter varje genomgång har det största (eller minsta) kvarvarande elementet "bubblat" till sin plats.
- **Analys**: Θ(n²) jämförelser i alla fall, eftersom den enkla versionen inte märker när arrayen redan är sorterad. Antalet byten är Θ(n²) i genomsnitt.
- Lätt att förstå men långsammast av de enkla algoritmerna i praktiken.

## SelectionSort.html — 11.5 Urvalssortering
- I varje genomgång letas det minsta (eller största) kvarvarande elementet upp och byts in på rätt plats. Ett byte per genomgång.
- **Analys**: Θ(n²) jämförelser i alla fall, men bara **Θ(n) byten**.
- Bra när det är dyrt att flytta poster (eller sortera pekare). Inte stabil i grundversionen.

## ExchangeSort.html — 11.6 Kostnaden för bytessortering
- Insertion-, bubbel- och urvalssortering är **bytessorteringar** (exchange sorts): de byter bara **intilliggande** element (eller rättar ett par åt gången).
- Varje sådant byte tar bort högst en inversion. En genomsnittlig array har n(n−1)/4 inversioner.
- Därför kostar **alla** algoritmer som bara byter intilliggande element Θ(n²) i genomsnitt. För att bli snabbare måste man flytta element långa sträckor åt gången.

## SortOpt.html — 11.7 Kodoptimering av sorteringsalgoritmer
- Små förbättringar av konstanter: flytta element i stället för att byta (spara posten och skifta de andra), undvik onödiga funktionsanrop, och kontrollera om ett byte behövs.
- Insertionsortering med skift i stället för byten blir märkbart snabbare. Bubbelsortering kan avbrytas när en genomgång saknar byten.
- Förbättringarna ändrar inte Θ(n²), men kan vara värdefulla för små n.

## Shellsort.html — 11.8 Shellsort
- **Shellsort** gör insertionsortering på dellistor med avstånd (increments), till exempel n/2, n/4, …, 1. Den sista genomgången är en vanlig insertionsortering på en nästan sorterad array.
- Tidiga genomgångar flyttar element långa sträckor, vilket bryter Θ(n²)-gränsen för bytessorteringar.
- Kostnaden beror på avståndsföljden. Med avstånd som halveras blir den ungefär Θ(n^1.5), och med bättre följder (till exempel …, 13, 4, 1 där varje är 3k + 1) blir den ännu bättre.
- Inte stabil. Enkel att skriva och snabb för medelstora arrayer.

## Mergesort.html — 11.9 Mergesort: idé
- **Söndra och härska** (divide and conquer): dela listan i två halvor, sortera varje halva rekursivt och **sammanfoga** (merge) de två sorterade halvorna.
- Sammanfogning: jämför de främsta elementen i halvorna och flytta det minsta till resultatet: Θ(n).
- **Analys**: T(n) = 2T(n/2) + n ger **Θ(n log n)** i alla fall: bästa, värsta och genomsnitt.
- Stabil, men kräver Θ(n) extra minne för arrayer. Passar bra för länkade listor och extern sortering.

## MergesortImpl.html — 11.10 Implementera Mergesort
- För arrayer behövs en hjälparray. Kopiera delarrayen dit och sammanfoga tillbaka till originalet.
- Optimeringar: använd insertionsortering för små delarrayer, och vänd den andra halvan vid kopieringen så att sammanfogningen slipper testa om en halva är slut.
- För länkade listor behövs inget extra minne för data. Listan delas genom att man går igenom den.

## Quicksort.html — 11.11 Quicksort
- Välj ett **pivotelement**. **Partitionera** så att mindre element hamnar till vänster och större till höger, och sortera sedan de två delarna rekursivt.
- Pivotval: till exempel mittenelementet eller medianen av tre, för att undvika att sorterad indata ger värsta fall.
- **Partition**: två index rör sig mot varandra från var sin ände och byter element som ligger på fel sida: Θ(n).
- **Analys**: bästa och genomsnittligt fall **Θ(n log n)**. Värsta fall **Θ(n²)**, när pivoten hela tiden är minst eller störst.
- In-place, men inte stabil. Oftast snabbast i praktiken. Optimeringar: insertionsortering för små delar och att sortera den mindre delen rekursivt först för att begränsa stackdjupet.

## Heapsort.html — 11.12 Heapsort
- Bygg en max-heap av arrayen (buildHeap, Θ(n)). Ta sedan bort maximum upprepade gånger och lägg det sist i arrayen (removeMax, Θ(log n) per gång).
- **Analys**: **Θ(n log n)** i bästa, värsta och genomsnittligt fall. In-place, men inte stabil.
- Långsammare än Quicksort i praktiken men har ett garanterat värsta fall. Bra när bara de k största behövs: Θ(n + k log n).

## BinSort.html — 11.13 Binsort
- **Binsort** (bucket sort) lägger varje post direkt i facket för dess nyckel: B[key] = post. Fungerar när nycklarna är heltal i ett känt intervall 0 till MaxKey − 1.
- Med listor i facken klaras dubletter. Kostnaden är **Θ(n + MaxKey)**.
- Snabbare än n log n bara när intervallet är litet jämfört med n. Ett stort intervall gör det dyrt.
- Bryter inte mot undre gränsen för sortering, eftersom den inte jämför nycklar.

## RadixSort.html — 11.14 Radixsortering
- **Radixsortering** sorterar nycklarna siffra för siffra, med början i den **minst signifikanta** siffran. Varje steg är en stabil binsort med r fack (r = basen).
- Eftersom varje steg är stabilt bevaras ordningen från tidigare siffror.
- **Array-baserad**: räkna hur många nycklar som har varje siffra (count), gör kumulativa summor för startpositioner och placera posterna i en hjälparray.
- **Analys**: Θ(k·(n + r)) för k siffror. För n olika nycklar behövs k ≥ log_r n, så i allmänhet blir det Θ(n log n). Snabbt när nycklarna är korta.

## SortingEmpirical.html — 11.15 Empirisk jämförelse av sorteringsalgoritmer
- Mätningar visar att insertionsortering vinner för mycket små n, medan Quicksort i allmänhet är snabbast för stora slumpmässiga arrayer, följd av Mergesort och Heapsort.
- Shellsort är förvånansvärt bra för medelstora n. Bubbel- och urvalssortering är långsamma.
- Indatans ordning spelar roll: redan sorterad indata är bästa fall för insertionsortering, men kan vara värsta fall för en naiv Quicksort.

## SortingLowerBound.html — 11.16 Undre gräns för sortering
- Varje sorteringsalgoritm som bara **jämför** nycklar kan beskrivas som ett **beslutsträd** (decision tree): varje inre nod är en jämförelse och varje löv en permutation.
- Trädet måste ha minst n! löv, så dess höjd är minst log₂(n!) = **Ω(n log n)**.
- Mergesort och Heapsort är alltså asymptotiskt optimala. Binsort och radixsortering kommer runt gränsen eftersom de inte jämför.

## SortSumm.html — 11.17 Sammanfattande övningar: sortering
- Kunna för varje algoritm: idé, bästa, värsta och genomsnittligt fall, stabilitet och extra minne.
- Insertion Θ(n²) (bästa Θ(n)), bubbel och urval Θ(n²) (urval har bara Θ(n) byten), Shellsort ungefär Θ(n^1.5), Mergesort Θ(n log n) (stabil, extra minne), Quicksort Θ(n log n) i genomsnitt men Θ(n²) i värsta fall, Heapsort Θ(n log n), Binsort och radix i linjär tid för begränsade nycklar.
- Undre gränsen Ω(n log n) gäller jämförelsebaserad sortering.

## SearchIntro.html — 12.1 Sökning: introduktion
- **Sökning** betyder att hitta posten med en viss nyckel (exakt matchning) eller alla poster i ett intervall.
- Metoder: sekventiell sökning och binärsökning i listor, direktåtkomst med hashning, samt trädbaserade index.

## BinarySearch.html — 12.2 Sökning i en array
- **Sekventiell sökning**: gå igenom elementen ett i taget. Θ(n) i värsta och genomsnittligt fall. Fungerar på osorterade data.
- **Binärsökning**: kräver sorterad array. Jämför med mittelementet och fortsätt i rätt halva. **Θ(log n)** i värsta fall.
- Binärsökning kan också ge platsen där en nyckel som saknas skulle sättas in.

## UnsortedSearch.html — 12.3 Sökning i osorterade listor
- I en osorterad lista måste varje element kunna granskas: sökningen har den undre gränsen **Ω(n)**.
- Beviset bygger på att en algoritm som hoppar över en position kan luras av indata där nyckeln ligger just där (motståndarargument).
- Sekventiell sökning är alltså optimal för osorterade data.

## SortedSearch.html — 12.4 Sökning i sorterade arrayer
- **Hoppsökning** (jump search): hoppa j steg i taget och sök sedan sekventiellt i rätt block. Bäst med j = √n, vilket ger Θ(√n).
- **Binärsökning** är optimal bland jämförelsebaserade metoder: undre gränsen är Ω(log n) (beslutsträd med n löv).
- **Interpolationssökning** (dictionary search) gissar platsen utifrån nyckelns värde. Med jämnt fördelade nycklar blir det Θ(log log n) i genomsnitt, men det kan bli Θ(n) i värsta fall.
- **Kvadratisk binärsökning** kombinerar interpolation med hopp av storlek √n.

## SelfOrg.html — 12.5 Självorganiserande listor
- I en **självorganiserande lista** flyttas element som efterfrågas ofta mot början, så att sekventiell sökning blir snabbare när åtkomsten är ojämn.
- **Frekvensräkning**: varje element har en räknare och listan hålls sorterad efter den.
- **Flytta först** (move-to-front): elementet som hittas flyttas till början. Anpassar sig snabbt efter förändringar.
- **Transponera** (transpose): elementet som hittas byter plats med det framför. Långsammare anpassning, och kan fastna i dåliga mönster.
- Fungerar bra när ett fåtal element står för de flesta sökningarna (till exempel enligt 80/20-regeln).

## GraphIntro.html — 13.1 Grafer: introduktion
- En **graf** G = (V, E) består av noder (hörn) och bågar (kanter). Grafen kan vara **riktad** eller **oriktad**, och viktad eller oviktad.
- Begrepp: grannar (adjacent), väg, cykel, enkel väg, sammanhängande (connected), komponent, **DAG** (riktad acyklisk graf), gles och tät graf.
- **Grannmatris** (adjacency matrix): |V|×|V|-matris, Θ(|V|²) minne, kontroll av en kant i Θ(1).
- **Grannlista** (adjacency list): en lista med grannar per nod, Θ(|V| + |E|) minne. Bättre för glesa grafer.

## GraphImpl.html — 13.2 Implementera grafer
- En graf-ADT har operationer som n() och e() (antal noder och kanter), setEdge, delEdge, weight och neighbors (eller first och next för att gå igenom grannar).
- Noderna har en **mark**-flagga för traverseringar (besökt eller inte besökt).
- Med matris kostar genomgång av grannarna Θ(|V|) per nod. Med lista kostar den Θ(antal grannar), alltså Θ(|V| + |E|) totalt.

## GraphTraversal.html — 13.3 Grafgenomlöpning
- En traversering besöker alla noder. Markera besökta noder så att cykler inte ger oändliga loopar. Starta om från obesökta noder om grafen inte är sammanhängande.
- **Djupet först** (DFS): gå så djupt som möjligt innan du backar. Rekursiv (eller med en stack). Ger ett DFS-träd.
- **Bredden först** (BFS): besök alla grannar först och sedan deras grannar, med en **kö**. Ger kortaste vägen i antal kanter i en oviktad graf.
- Båda kostar **Θ(|V| + |E|)** med grannlista och Θ(|V|²) med matris.

## GraphTopsort.html — 13.4 Topologisk sortering
- En **topologisk sortering** ordnar noderna i en **DAG** så att varje kant går från en tidigare till en senare nod, till exempel för att schemalägga uppgifter med förkunskapskrav.
- **DFS-lösning**: skriv ut varje nod när DFS är klar med den (postorder). Den omvända ordningen är en topologisk sortering.
- **Kö-baserad lösning**: räkna ingående kanter för varje nod. Lägg noder med 0 inkommande kanter i en kö, ta ut en nod i taget och minska grannarnas räknare. Om noder blir kvar finns en cykel.
- Båda kostar Θ(|V| + |E|).

## GraphShortest.html — 13.5 Kortaste vägar
- **Single-source shortest paths**: kortaste vägen från en startnod till alla andra i en viktad graf med icke-negativa vikter.
- **Dijkstras algoritm**: välj alltid den obesökta noden med minst känt avstånd, markera den som klar och uppdatera (relaxera) grannarnas avstånd: D[w] = min(D[w], D[v] + vikt(v, w)).
- Med linjär sökning efter minsta avståndet: Θ(|V|²), bra för täta grafer. Med prioritetskö (heap): Θ((|V| + |E|) log |E|), bra för glesa grafer.
- Fungerar inte med negativa vikter.

## MCST.html — 13.6 Minsta uppspännande träd
- Ett **minsta uppspännande träd** (MST/MCST) förbinder alla noder i en sammanhängande, oriktad och viktad graf med minsta möjliga totala kantvikt. Det har |V| − 1 kanter och inga cykler.
- **Prims algoritm**: börja i en nod och lägg hela tiden till den billigaste kanten från trädet till en nod utanför. Den liknar Dijkstra, men D[v] är kantvikten och inte vägens längd.
- Kostnad: Θ(|V|²) med linjär sökning, eller Θ((|V| + |E|) log |E|) med prioritetskö.
- Varför det fungerar: den billigaste kanten över ett snitt hör alltid till något minsta uppspännande träd.

## Kruskal.html — 13.7 Kruskals algoritm
- Sortera kanterna efter vikt (eller använd en min-heap). Gå igenom dem från billigast och lägg till en kant om den förbinder två **olika** komponenter.
- Komponenterna hålls med **Union/Find**: FIND kontrollerar om ändpunkterna redan sitter ihop, och UNION slår ihop komponenterna.
- Kostnad: dominerad av sorteringen, **Θ(|E| log |E|)**. Bra för glesa grafer.

## Floyd.html — 13.8 Kortaste vägar mellan alla par
- **Floyds algoritm** räknar ut kortaste avståndet mellan alla par av noder med dynamisk programmering.
- Idé: för varje k, tillåt nod k som mellannod: D[i][j] = min(D[i][j], D[i][k] + D[k][j]).
- Tre nästlade loopar ger **Θ(|V|³)**. Enkel att implementera, och bra för täta grafer eller när alla par behövs.

## DynamicProgramming.html — 14.1 Dynamisk programmering
- **Dynamisk programmering** löser problem där samma delproblem återkommer många gånger: varje delproblem löses en gång och resultatet sparas i en tabell.
- **Fibonacci**: den naiva rekursionen tar exponentiell tid, medan en tabell (eller två variabler) ger Θ(n).
- **Kappsäcksproblemet** (knapsack): kan en delmängd av föremålen fylla exakt kapaciteten K? Bygg en tabell över föremål i och kapacitet k. Kostnad Θ(nK), vilket är pseudopolynomiellt eftersom det beror på talet K.
- Arbeta nedifrån och upp (fyll tabellen) eller uppifrån och ned med memoisering.

## Probabilistic.html — 14.2 Probabilistiska algoritmer
- En **probabilistisk algoritm** använder slumptal. Den kan vara snabb i förväntan men ibland långsam, eller ge rätt svar med hög sannolikhet.
- **Las Vegas**-algoritmer ger alltid rätt svar, och det är körtiden som varierar (till exempel Quicksort med slumpad pivot). **Monte Carlo**-algoritmer kan ge fel med liten sannolikhet.
- Exempel: att hitta ett tal bland de största genom att plocka några slumpvis och ta det största.

## SkipList.html — 14.3 Skiplistor
- En **skiplista** är en sorterad länkad lista med extra pekarnivåer. Varje nod får ett slumpat antal nivåer: hälften har nivå 1, en fjärdedel nivå 2 och så vidare.
- Sökning börjar på högsta nivån och går ner en nivå när nästa nod är för stor. Det är som binärsökning i en lista.
- Insättning: slumpa nivån och länka in noden på varje nivå.
- Förväntad kostnad **Θ(log n)** för sökning, insättning och borttagning, oavsett insättningsordning. Värsta fall är Θ(n) men osannolikt.

## Sparse.html — 14.4 Glesa matriser
- En **gles matris** har nästan bara nollor. Att lagra hela matrisen slösar minne.
- Lagra bara elementen som inte är noll, till exempel i länkade listor per rad och kolumn (orthogonal lists), där varje nod har rad, kolumn, värde och två pekare.
- Det lönar sig när andelen element som inte är noll är liten. Varje lagrat element kostar mer minne än i en vanlig matris.

## BoundMax.html — 14.5 Hitta största värdet
- Att hitta största värdet bland n element kräver minst **n − 1 jämförelser**: varje element utom vinnaren måste ha "förlorat" minst en jämförelse.
- Den enkla algoritmen (gå igenom och spara det största) använder exakt n − 1 jämförelser och är alltså optimal.
- Exemplet visar hur man bevisar en exakt undre gräns, inte bara en asymptotisk.

## BoundAdversary.html — 14.6 Motståndarbevis för undre gränser
- I ett **motståndarbevis** (adversary argument) svarar en motståndare på algoritmens jämförelser så att algoritmen tvingas göra så många jämförelser som möjligt, men alltid så att svaren är konsekventa med någon indata.
- Om motståndaren kan hålla svaret osäkert i k jämförelser behöver varje algoritm minst k jämförelser.
- Exempel: att hitta andra största värdet kräver n + ⌈log n⌉ − 2 jämförelser.

## BoundState.html — 14.7 Undre gränser med tillståndsrymd
- Beskriv vad algoritmen vet som **tillstånd** (till exempel hur många element som kan vara störst eller minst). Varje jämförelse kan bara ändra tillståndet begränsat.
- Räkna hur många tillståndsändringar som krävs från start till lösning. Det ger en undre gräns.
- Exempel: att hitta både största och minsta värdet kräver ⌈3n/2⌉ − 2 jämförelser, vilket uppnås genom att jämföra elementen parvis.

## BoundiBest.html — 14.8 Hitta det i:te största elementet
- Att hitta det i:te största elementet (till exempel medianen) kan göras i Θ(n) utan att sortera.
- **Quickselect**: partitionera som i Quicksort och fortsätt bara i den del som innehåller det sökta elementet. Θ(n) i genomsnitt men Θ(n²) i värsta fall.
- Med en smart pivot (medianen av medianer i grupper om fem) blir det Θ(n) även i värsta fall.

## SortingOptimal.html — 14.9 Optimal sortering
- Den exakta undre gränsen för jämförelsebaserad sortering är ⌈log₂(n!)⌉ jämförelser.
- För små n kan man hitta exakt optimala metoder (till exempel att sortera fem element med sju jämförelser). Merge insertion ligger nära gränsen.
- I praktiken är skillnaden mot Mergesort liten. Den asymptotiska gränsen Ω(n log n) är det viktiga.

## CarlGauss.html — 15.3 Carl Friedrich Gauss
- Tysk matematiker (1777–1855). Enligt anekdoten summerade han talen 1 till 100 som barn genom att para ihop dem: 50 par med summan 101 ger 5050.
- Samma knep ger formeln Σ i = n(n+1)/2, som ständigt används i algoritmanalys.

## FrancisBacon.html — 15.4 Francis Bacon
- Engelsk filosof och statsman (1561–1626), känd för den vetenskapliga metoden med observation och experiment.
- Han hittade på en tidig binär kod: varje bokstav kodades som fem symboler av två slag (a och b). Det är samma idé som binär kodning av tecken.
