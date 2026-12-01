# Šta pratim kad pravim i proveravam sajt

Jedan sajt odjednom. Sledeći ne počinjem dok trenutni ne prođe sve korake. Nijedan korak se ne preskače bez tvoje izričite reči. Nikad ne pišem da je neki alat pokrenut ako nije.

## Pravljenje

1. **Izbor sajta.** Vrsta posla, grad, kupac, prvo pitanje koje taj kupac postavlja. Gledam poslednja tri reda u `design-log.md`. Novi sajt se mora razlikovati u bar 4 kolone.
2. **Istraživanje i inspiracija.** Tri reference (uobičajeno u kategoriji, najbolji u kategoriji, kontrast). Prave cene iz pretrage. Činjenice upisujem u brief sa izvorom.
3. **Alati se pokreću stvarno.** `ui-ux-pro-max --design-system` i 21st `get_inspiration`. Sirov rezultat ide u `_briefs/<folder>.evidence/`. Ako alat ne vrati ništa, u fajlu piše da nije vratio ništa.
4. **Brief** u `_briefs/<folder>.md`: istraživanje, ui-ux-pro-max, 21st, copy brief (kupac, sumnja, dokaz, ton, reči koje izbegavam, jedna akcija), ideja za hero, najmanje 10 varijanti sekcija, po čemu se razlikuje od poslednja tri, 30 znakova.
5. **Copy pre dizajna.**
   - Pravilo 40: h1 kaže uslugu i mesto u 9 reči ili manje ("Dog walking in Minneapolis."). Prvi pasus počinje sa "For <kupac>" i kaže šta kupac dobija.
   - Grad uzimam iz naslova stranice i JSON-LD, nikad iz glave.
   - Glas firme, prvo korist pa osobina, jedna ideja po rečenici (do 18 reči, najviše 34), bez uzvičnika i bez dugih crtica.
   - Dugmad su glagol + predmet. Nema prepričanih recenzija.
   - Zabranjene reči: assum, probably, invented, according to, seamless, premium, oasis, lush, luxury, elevate, unlock your, supercharge, game-changer, cutting-edge, robust, delve, best friend, furbaby, pampered.
   - Test: da li bi vlasnik to rekao za pultom? Da li rečenica stoji na sajtu bilo kog konkurenta?
6. **Struktura.** 12 sekcija, svaka odgovara na jedno pitanje kupca. Jedan alat koji radi i predaje podatke formi preko polja `note`. Galerija, cenovnik, blok za posebne poslove, FAQ, kontakt sa "open now" linijom, jedan vidljiv telefon.
7. **Boje.** Najmanje 4 heksa u briefu, svi prisutni u style.css, kontrast teksta najmanje 4.5:1.
8. **Fontovi** samo sa liste: Manrope, Inter, DM Sans, Plus Jakarta Sans, Outfit, Sora, Space Grotesk, Playfair Display, Cormorant Garamond, Libre Baskerville, Work Sans, Karla, Lora, Source Serif 4, Barlow, Archivo. Par se ne sme ponoviti iz poslednja tri sajta.
9. **Dizajn i raznolikost.** Hero, signature element, stil kartica, navigacija: sve drugačije od poslednja tri sajta.
10. **Fotografije.** Samo besplatne (Unsplash). Contact sheet po ID-u, provera finalista u većoj veličini, odbacujem sve sa vidljivim brendom, logoom, telefonom ili čitljivim tekstom.
11. **Izrada.** index.html, style.css, app.js, robots.txt, JSON-LD. Prvo mobilni. Kad menjam CSS/JS, povećam `?v=` u linkovima, inače browser prikazuje staru verziju.

## Provera

12. **Gate: `./ship.sh <folder>`.** Pokreće tri provere:
    - `gate-process.py`: brief i sekcije, evidence fajlovi, paleta u css-u, fontovi i par, redovi u design-log i README, hero pravilo, isti grad svuda, jedan telefon, zabranjene reči, dužina rečenica, forma sa `note`.
    - `check-site.py`: bogatstvo stranice i hero provera na 390 px.
    - `layout-check.py`: preklapanja, prelomljene etikete, prelivanje, horizontalni scroll na 320/390/728/1024/1366 px.

    Greška je i ako server ne radi, ako se provera sruši ili ako nema OK linije. Provere ne menjam da bi prošle, nego popravljam uzrok. Pre-push hook ne dozvoljava push ako promenjeni sajt nema svež pečat.
13. **Gledam slike.** Otvaram svaki screenshot na 390 i 1366 i ispravljam ono što vidim, čak i ako je gate prošao.
14. **Revizija copy-ja.** Čitam kao vlasnik i kao stranac. Grep na zabranjene reči, duge crtice, emoji. Ručno proveravam matematiku alata prema stranici.
15. **Log, commit, push.** Red u `design-log.md` i `README.md`. Commit bez ikakvih Co-Authored-By linija.
16. **Provera uživo.** Posle deploya otvaram živi link sa novim `?v=`. Proveravam da se sve slike učitavaju, da nema horizontalnog scrolla, da alat računa tačno i da hero izgleda kako treba.
17. **Izveštaj** na srpskom, kratak: link, šta kaže hero, šta alat radi, šta je provereno, šta nije.
18. **Pouke.** Sve novo ide u `standing-rules.md`, a gde može i kao nova provera u skriptama.
