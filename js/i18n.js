/*
 * Bilingue italiano / inglese.
 *
 * Una sola copia delle pagine: i testi traducibili portano l'attributo
 * data-i18n="chiave" e vengono sostituiti a runtime. Duplicare i file HTML
 * avrebbe garantito che le due versioni divergessero.
 *
 * Uso nell'HTML:   <h1 data-i18n="titolo">Testo italiano</h1>
 *   attributi:     data-i18n-attr="placeholder:chiave"
 * Uso in JS:       t("chiave")  oppure  t("chiave", {n: 5})
 */

const DIZ = {
  it: {
    // --- comune ---
    "lingua.altra": "English",
    "nav.home": "← McGenus Web",
    "nav.software": "Apri il software",
    "nav.biblio": "Bibliografia",
    "nav.teoria": "Teoria",
    "home.h": "Analisi topologica<br>di strutture RNA",
    "home.sotto": "Genus, genus trace, fingerprint matrix e diagrammi — nel browser, senza installare nulla.",
    "home.p0.h": "Teoria",
    "home.p0.p": "Dai diagrammi planari ai modelli a matrici, fino al genus come misura della complessità degli pseudonodi.",
    "home.p0.v": "Leggi →",
    "teo.tit": "Teoria",
    "teo.sotto": "Sintesi del quadro teorico, seguendo Cangiotti e Grasso (2025).",

    // --- intestazione ---
    "hd.tag": "Analisi topologica di strutture RNA: genus, genus trace, fingerprint matrix e diagrammi.",
    "hd.tagApp": "genus, genus trace, fingerprint matrix e diagrammi — nel browser",
    "hd.attr": 'Sviluppato originariamente in C++ da <a href="https://doi.org/10.1093/nar/gks1204" target="_blank" rel="noopener">M. Bon, C. Micheletti e H. Orland (2012)</a>, sulla base della teoria dei modelli a matrici di Orland e Zee; aggiornato e adattato per l\'analisi topologica comparata da <a href="https://doi.org/10.1007/s10441-025-09500-9" target="_blank" rel="noopener">N. Cangiotti e S. Grasso (2025)</a>. Questa versione web è una traduzione in Python del codice originale, con l\'aggiunta di genus trace e fingerprint matrix.',
    "hd.attrApp": 'Sviluppato originariamente in C++ da <a href="https://doi.org/10.1093/nar/gks1204" target="_blank" rel="noopener">Bon, Micheletti e Orland (2012)</a>; aggiornato e adattato da <a href="https://doi.org/10.1007/s10441-025-09500-9" target="_blank" rel="noopener">Cangiotti e Grasso (2025)</a>.',

    // --- pagina iniziale ---
    "home.capDisk": "Lo stesso pseudonodo come diagramma a disco: le corde che si intersecano non possono essere districate sul piano.",
    "home.h2": "Che cosa misura il genus",
    "home.intro": "Una struttura RNA si rappresenta come diagramma ad archi. Se gli archi non si incrociano la struttura è annidata e si disegna sul piano: <b>genus 0</b>. Ogni configurazione che non si può districare richiede un manico in più sulla superficie che la ospita: gli pseudonodi alzano il genus. Il valore si ricava dalla caratteristica di Eulero del grafo a nastro associato.",
    "home.porta1.h": "Apri il software",
    "home.porta1.p": "Carica una struttura (<span class=\"m\">ct</span>, <span class=\"m\">bpseq</span>, dot-bracket) e ottieni genus, genus trace, fingerprint matrix e i quattro diagrammi — subito, senza attese. Oppure parti da una sequenza e lascia che sia il Monte Carlo a predire la struttura.",
    "home.porta1.v": "Vai al software →",
    "home.porta2.h": "Bibliografia",
    "home.porta2.p": "I lavori su cui poggia il metodo, dai diagrammi planari di ’t Hooft ai modelli a matrici per l'RNA di Orland e Zee, fino a McGenus, alla genus trace e all'analisi comparata del 2025.",
    "home.porta2.v": "Vai alla bibliografia →",
    "home.cosa": "Che cosa calcola",
    "home.c1.h": "Genus <span class=\"fx\">g</span>",
    "home.c1.p": "Complessità topologica complessiva: quanti manici servono alla superficie perché il diagramma vi si immerga senza incroci.",
    "home.c2.h": "Genus trace <span class=\"fx\">g(i)</span>",
    "home.c2.p": "Genus dei primi <span class=\"fx\">i</span> residui. Rivela i domini lungo la catena: dove sale, lì si chiude uno pseudonodo.",
    "home.c3.h": "Fingerprint <span class=\"fx\">g<sub>ij</sub></span>",
    "home.c3.p": "Genus di ogni sotto-catena fra <span class=\"fx\">i</span> e <span class=\"fx\">j</span>. La mappa completa della topologia interna.",
    "home.c4.h": "Diagrammi",
    "home.c4.p": "Ad archi, a disco, classico e a doppia linea — le rappresentazioni usate nel paper, esportabili in SVG.",
    "home.foot": "Traduzione Python e versione web del McGenus originale.",
    "home.foot.test": "verifica del motore",
    "home.capArc": "Diagramma ad archi di una struttura con pseudonodo ({n} nt, <b>genus {g}</b>). Gli archi blu non si incrociano fra loro; quelli arancioni li attraversano — ed è quell'intreccio a rendere impossibile disegnare la struttura sul piano.",

    // --- pagina iniziale: teoria e limiti ---
    "hero.h1": "La topologia <em>del folding</em>",
    "eq.occhiello": "L'energia libera che il programma minimizza",
    "eq.leg1": "energia libera dell'elica <span class=\"fx\">i</span>",
    "eq.leg2": "vale 1 se l'elica è nella struttura, 0 altrimenti",
    "eq.leg3": "potenziale chimico topologico",
    "eq.leg4": "genus della struttura",
    "eq.mu": "Il termine <span class=\"fx\">μ·g</span> è ciò che distingue McGenus da un predittore ordinario: assegna un <b>costo</b> alla complessità topologica. Alzando <span class=\"fx\">μ</span> si scoraggiano gli pseudonodi, abbassandolo se ne ammettono di più.",
    "eq.mu2": "Il legame con la teoria è diretto: <span class=\"fx\">μ = −2k<sub>B</sub>T ln N</span>, dove <span class=\"fx\">N</span> è la dimensione delle matrici del modello. Non è un parametro biologico, ma il regolatore che ordina le strutture per genus.",

    "th.a.h": "Dai diagrammi planari all'RNA",
    "th.a.p": "Nel 1974 ’t Hooft mostra che i diagrammi di una teoria di gauge si ordinano secondo il genus della superficie su cui si disegnano, tramite lo sviluppo in <span class=\"fx\">1/N</span>. Orland e Zee (2002) trasportano l'idea all'RNA: la funzione di partizione del folding diventa un integrale di matrici, e i termini in <span class=\"fx\">N<sup>−2g</sup></span> classificano le strutture per complessità topologica.",
    "th.b.h": "Il diagramma ad archi",
    "th.b.p": "La catena si distende su una retta e ogni coppia di basi diventa un arco. Se nessun arco ne incrocia un altro la struttura è <b>annidata</b>: si disegna sul piano, genus 0. È il regime che i predittori classici sanno trattare.",
    "th.c.h": "Gli pseudonodi alzano il genus",
    "th.c.p": "Due archi che si intersecano non si districano nel piano. Serve un manico: il kissing hairpin vive su un toro, genus 1. Il genus conta quanti manici servono — ed è un invariante, non dipende da come si disegna il diagramma.",
    "th.d.h": "Genus trace e fingerprint",
    "th.d.p": "Il genus complessivo è un numero solo. La <b>genus trace</b> <span class=\"fx\">g(i)</span> lo calcola sui primi <span class=\"fx\">i</span> residui: i suoi gradini dicono dove si chiude un intreccio, rivelando i domini. La <b>fingerprint</b> <span class=\"fx\">g<sub>ij</sub></span> estende il conto a ogni sotto-catena. Introdotte da Zając et al. (2018), sono implementate qui.",
    "th.e.h": "Predetto contro sperimentale",
    "th.e.p": "McGenus forma <b>solo coppie canoniche</b> (Watson-Crick e wobble), mentre il genus sperimentale conta anche i contatti non canonici — che nelle strutture terziarie sono spesso proprio quelli che generano gli intrecci. La predizione risulta quindi <b>sistematicamente più bassa</b>: è una differenza attesa, non un errore.",
    "th.e.n": "Sulle 739 sequenze del confronto 2025 con riferimento sperimentale, il genus medio predetto è 0,9 contro 4,3 misurato. Sulle tRNA il caso è esemplare: il cloverleaf canonico è annidato, e sono i contatti terziari D-loop/T-loop — non canonici — a portare il genus sperimentale intorno a 4.",
    "th.eu.h": "Come si calcola, in pratica",
    "th.eu.p": "Il genus non si stima: si conta. Si costruisce il grafo a nastro associato al diagramma e se ne ricava la caratteristica di Eulero, da cui il genus segue immediatamente. Il programma lo fa in modo incrementale, arco per arco.",
    "eu.occhiello": "La misura",
    "eu.ann.vef": "vertici · spigoli · facce",
    "eu.ann.chi": "caratteristica di Eulero",
    "eu.ann.g": "genus",
    "eu.ann.p": "punture",
    "th.occhiello": "Nozioni",
    "th.tit": "Che cosa dice il genus, e che cosa non dice",
    "th.1.h": "Il diagramma ad archi",
    "th.1.p": "La catena si distende su una retta e ogni coppia di basi diventa un arco. Se nessun arco ne incrocia un altro la struttura è annidata: si disegna sul piano senza sovrapposizioni, e il genus è <b>0</b>.",
    "th.2.h": "Gli pseudonodi alzano il genus",
    "th.2.p": "Due archi che si intersecano non si possono districare nel piano. Servono manici: ogni intreccio irriducibile ne richiede uno, e il conto dei manici <i>è</i> il genus. Un kissing hairpin vive su un toro, cioè genus 1.",
    "th.3.h": "Genus trace: dove si chiudono i domini",
    "th.3.p": "Il genus calcolato sui primi <span class=\"fx\">i</span> residui, al variare di <span class=\"fx\">i</span>. I gradini indicano dove un intreccio si completa: la trace rivela l'organizzazione della molecola in domini, che il solo valore complessivo nasconde.",
    "th.4.h": "Fingerprint: la mappa completa",
    "th.4.p": "Il genus di <i>ogni</i> sotto-catena fra <span class=\"fx\">i</span> e <span class=\"fx\">j</span>. La trace ne è la prima riga; il resto della matrice dice quali porzioni sono topologicamente intricate e quali no.",
    "th.5.h": "Predetto contro sperimentale",
    "th.5.p": "Attenzione a confrontare i due numeri. McGenus forma <b>solo coppie canoniche</b> (Watson-Crick e wobble), mentre il genus sperimentale dei database conta anche i contatti non canonici — che nelle strutture terziarie sono spesso proprio quelli che generano gli intrecci. La predizione risulta quindi <b>sistematicamente più bassa</b>.",
    "th.5.n": "Sulle 739 sequenze del confronto 2025 con riferimento sperimentale: genus medio 0,9 predetto contro 4,3 misurato. Sulle tRNA il divario è netto — il cloverleaf canonico è annidato, mentre i contatti terziari D-loop/T-loop, non canonici, sono ciò che porta il genus sperimentale a ~4.",
    "fig.pred": "predetto",
    "fig.sper": "sperimentale",
    "fig.g0": "nessun incrocio · genus 0",
    "fig.g1": "archi incrociati · genus 1",
    "lim.occhiello": "Prima di iniziare",
    "lim.tit": "Limiti ragionevoli",
    "lim.p": "L'analisi topologica di una struttura già nota è immediata a qualunque lunghezza. È la <b>predizione</b> a costare: il numero di passi Monte Carlo cresce col numero di eliche candidate, che a sua volta cresce con la sequenza.",
    "lim.th1": "lunghezza", "lim.th2": "analisi topologica", "lim.th3": "predizione qui",
    "lim.r1": "fino a 50 nt", "lim.r1b": "istantanea", "lim.r1c": "pochi secondi",
    "lim.r2": "50 – 120 nt", "lim.r2b": "istantanea", "lim.r2c": "da mezzo minuto a qualche minuto",
    "lim.r3": "120 – 250 nt", "lim.r3b": "istantanea", "lim.r3c": "vari minuti, con pazienza",
    "lim.r4": "oltre 250 nt", "lim.r4b": "istantanea", "lim.r4c": "non disponibile nel browser",
    "lim.nota": "Oltre i 250 nt conviene il pacchetto Python in locale: una sequenza da 522 nt richiede circa 25 minuti su un portatile. Se hai già la struttura (da PDB o da un database), caricala direttamente: genus, trace, fingerprint e diagrammi arrivano subito, a qualsiasi lunghezza.",
    "lim.maxgenus": "Un avvertimento pratico: il parametro <b>genus massimo</b> limita la ricerca. Se lo lasci troppo basso su una sequenza lunga, il risultato sbatte contro il tetto e misura il vincolo, non la molecola. Come ordine di grandezza, il genus sperimentale cresce di circa 0,05 per nucleotide.",

    // --- applicazione: pannello sinistro ---
    "app.h.input": "Struttura o sequenza",
    "app.ph.seq": "Incolla una sequenza RNA (A, C, G, U)\noppure trascina qui un file .ct / .bpseq / dot-bracket / FASTA.\n\nCon una struttura l'analisi è immediata.\nCon la sola sequenza serve la predizione (più lenta).",
    "app.drop": "rilascia il file per importarlo",
    "app.btn.file": "importa file…",
    "app.btn.exStruct": "esempio: struttura",
    "app.btn.exSeq": "esempio: sequenza",
    "app.btn.runStruct": "Analizza la struttura",
    "app.h.fold": "Predizione della struttura",
    "app.lb.genpen": "penalità genus (µ)",
    "app.lb.maxgenus": "genus massimo",
    "app.lb.nsub": "n. subottimali",
    "app.lb.sph": "passi MC / elica",
    "app.opt.sph1000": "1000 (consigliato)",
    "app.opt.sph3000": "3000 (come l'originale)",
    "app.btn.runFold": "Predici la struttura",
    "app.btn.abort": "Interrompi",
    "app.h.come": "Come funziona",
    "app.come1": "<b>Genus, trace, fingerprint e diagrammi</b> girano interamente qui nel browser, in JavaScript: sono immediati e non richiedono alcun server.",
    "app.come2": "<b>La predizione della struttura</b> è un'altra cosa: usa il vero codice Python di McGenus, eseguito nel browser tramite Pyodide (~15 MB scaricati alla prima predizione, poi in cache). Per questo è limitata a sequenze brevi.",

    // --- applicazione: risultati ---
    "app.h.an": "Analisi da eseguire",
    "app.an.trace": "genus trace",
    "app.an.fp": "fingerprint matrix",
    "app.an.dig": "diagrammi",
    "app.an.nota": "Deseleziona ciò che non ti serve per alleggerire la pagina. Nella predizione, saltare la fingerprint fa risparmiare tempo sulle sequenze lunghe.",
    "app.h.ris": "Risultato",
    "app.lb.dbn": "notazione dot-bracket",
    "app.h.rank": "Strutture subottimali",
    "app.th.rank": "rank", "app.th.F": "F (kcal/mol)",
    "app.th.genus": "genus", "app.th.pairs": "coppie",
    "app.h.dig": "Diagrammi",
    "app.tab.arc": "ad archi", "app.tab.disk": "a disco",
    "app.tab.classical": "classico", "app.tab.double_line": "doppia linea",
    "app.h.tp": "Genus a due punti",
    "app.tp.desc": "genus della sotto-catena fra <b id=\"tpI\">1</b> e <b id=\"tpJ\">1</b>",
    "app.tp.all": "tutta la catena",
    "app.lb.tpi": "estremo sinistro i", "app.lb.tpj": "estremo destro j",
    "app.tp.cap": "Spostando i cursori si legge il genus di un tratto qualunque della catena, cioè l'elemento (i, j) della fingerprint matrix. Con i = 1 si ritrova la genus trace.",
    "app.h.trace": "Genus trace",
    "app.h.fp": "Fingerprint matrix",
    "app.st.genus": "genus", "app.st.len": "lunghezza",
    "app.st.F": "F kcal/mol", "app.st.pairs": "coppie", "app.st.hel": "helipoint",
    "app.dl.dbn": "dot-bracket", "app.dl.trace": "trace (CSV)",
    "app.dl.fp": "fingerprint (CSV)", "app.dl.svg": "scarica SVG",
    "app.res": "residui", "app.pairsIn": "coppie interne",

    // --- applicazione: messaggi dinamici ---
    "msg.noSeq": "Nessuna sequenza riconosciuta.",
    "msg.multi": "Il file contiene {n} record: viene usato il primo (<b>{nome}</b>). Per gli altri, caricali separatamente.",
    "msg.conStruct": "contiene già una struttura ({n} coppie): l'analisi è immediata.",
    "msg.soloSeq": "solo sequenza: serve la predizione.",
    "msg.troppoLunga": "<b>{n} nt: troppo lunga per il browser.</b> Oltre {max} nt la predizione richiederebbe troppo tempo. Scarica il pacchetto Python ed eseguilo in locale; l'analisi topologica qui resta disponibile se carichi una struttura già determinata.",
    "msg.stima": "{n} nt. La prima predizione scarica ~15 MB (Pyodide), poi resta in cache. Stima indicativa: {t}.",
    "msg.stima.veloce": "pochi secondi",
    "msg.stima.medio": "circa un minuto",
    "msg.stima.lento": "vari minuti",
    "msg.daStruttura": "Topologia della <b>struttura importata</b>: nessuna predizione eseguita. È il caso utile per confrontare dati sperimentali con le predizioni.",
    "msg.interrotta": "Predizione interrotta dopo {t}.",
    "msg.avvisi": "<b>Avvisi sulla sequenza</b>",
    "fase.eliche": "generazione delle eliche…",
    "fase.compatibilita": "matrice di compatibilità…",
    "fase.montecarlo": "Monte Carlo",
    "fase.fingerprint": "fingerprint matrix…",
    "fase.avvio": "avvio…",
    "prog.inCorso": "predizione in corso…",

    // --- didascalie dei diagrammi ---
    "dia.arc": "Diagramma ad archi (stretching): la spina dorsale è una retta e ogni coppia di basi un arco. Gli archi che si incrociano sono pseudonodi e contribuiscono al genus.",
    "dia.disk": "Diagramma a disco: le basi giacciono sul cerchio e le coppie sono corde. Il genus è il numero minimo di manici della superficie su cui il diagramma si immerge senza incroci.",
    "dia.classical": "Diagramma classico: layout rilassato che riproduce il consueto disegno con steli e anse; i contatti incrociati restano visibili.",
    "dia.double_line": "Notazione a doppia linea (fatgraph): ogni filamento è sdoppiato in un nastro. Contando vertici, spigoli e facce si ottiene χ = V − E + F = 2 − 2g − p.",
    "cap.trace": "Genus della sotto-catena fra il primo e l'i-esimo residuo.",
    "cap.traceEns": "Genus della sotto-catena fra il primo e l'i-esimo residuo. Come nella Fig. 6 del paper la trace è un <b>ensemble statistico</b>: banda min–max sulle subottimali, tratteggio = media, arancione = moda, linea spessa = struttura scelta.",
    "cap.fp": "Genus della sotto-catena fra il residuo i (riga) e j (colonna). Valore massimo: {g}. Passa il mouse per leggere g(i,j).",

    // --- bibliografia ---
    "bib.tit": "Bibliografia",
    "bib.tag": "I riferimenti teorici e computazionali su cui poggia il metodo, nell'ordine in cui il filone si è sviluppato.",
    "bib.s1": "Diagrammi planari e modelli a matrici",
    "bib.s1i": "L'origine del metodo è in fisica teorica: l'idea che un diagramma si possa classificare per genus nasce dall'espansione 1/N delle teorie di gauge.",
    "bib.s2": "Dai modelli a matrici al folding dell'RNA",
    "bib.s2i": "Orland e Zee trasferiscono l'espansione in 1/N all'RNA: il genus diventa il parametro che ordina gli pseudonodi per complessità.",
    "bib.s3": "Classificazione topologica e algoritmi di predizione",
    "bib.s3i": "La teoria diventa software: dalla classificazione delle strutture agli algoritmi che le predicono, fino a McGenus.",
    "bib.s4": "Combinatoria e teoria topologica dell'RNA",
    "bib.s4i": "Il versante matematico: spazi di strutture, filtrazioni per genus, ricorsione topologica sui diagrammi di corde.",
    "bib.s5": "Genus trace, fingerprint e analisi comparata",
    "bib.s5i": "Le generalizzazioni del genus a funzione di posizione lungo la catena, e il confronto sistematico fra predizione e dato sperimentale.",
    "bib.s6": "Pseudonodi, contesto strutturale e strumenti",
    "bib.s6i": "Il contorno biologico e gli strumenti affini per pseudonodi e rappresentazione delle strutture.",
    "bib.p.orland": "Il lavoro fondativo: la funzione di partizione dell'RNA come integrale di matrici.",
    "bib.p.mcgenus": "Il software originale in C++: parallel tempering sugli helipoint con penalità di genus. È il codice tradotto in questa versione.",
    "bib.p.turner": "Le regole energetiche di Turner usate dal modello.",
    "bib.p.zajac": "Introduce la genus trace e la fingerprint matrix, entrambe implementate qui.",
    "bib.p.rubach": "Il database di genus sperimentali usato come riferimento nel confronto del 2025.",
    "bib.p.cg": "Confronta le predizioni di McGenus con i genus sperimentali su 1147 sequenze; è il lavoro all'origine di questa versione.",
  },

  en: {
    "lingua.altra": "Italiano",
    "nav.home": "← McGenus Web",
    "nav.software": "Open the software",
    "nav.biblio": "References",
    "nav.teoria": "Theory",
    "home.h": "Topological analysis<br>of RNA structures",
    "home.sotto": "Genus, genus trace, fingerprint matrix and diagrams — in the browser, nothing to install.",
    "home.p0.h": "Theory",
    "home.p0.p": "From planar diagrams to matrix models, up to the genus as a measure of pseudoknot complexity.",
    "home.p0.v": "Read →",
    "teo.tit": "Theory",
    "teo.sotto": "A summary of the theoretical framework, following Cangiotti and Grasso (2025).",

    "hd.tag": "Topological analysis of RNA structures: genus, genus trace, fingerprint matrix and diagrams.",
    "hd.tagApp": "genus, genus trace, fingerprint matrix and diagrams — in your browser",
    "hd.attr": 'Originally developed in C++ by <a href="https://doi.org/10.1093/nar/gks1204" target="_blank" rel="noopener">M. Bon, C. Micheletti and H. Orland (2012)</a>, building on the matrix-model theory of Orland and Zee; updated and adapted for comparative topological analysis by <a href="https://doi.org/10.1007/s10441-025-09500-9" target="_blank" rel="noopener">N. Cangiotti and S. Grasso (2025)</a>. This web version is a Python translation of the original code, extended with genus trace and fingerprint matrix.',
    "hd.attrApp": 'Originally developed in C++ by <a href="https://doi.org/10.1093/nar/gks1204" target="_blank" rel="noopener">Bon, Micheletti and Orland (2012)</a>; updated and adapted by <a href="https://doi.org/10.1007/s10441-025-09500-9" target="_blank" rel="noopener">Cangiotti and Grasso (2025)</a>.',

    "home.capDisk": "The same pseudoknot as a disk diagram: chords that intersect cannot be disentangled in the plane.",
    "home.h2": "What the genus measures",
    "home.intro": "An RNA structure is represented as an arc diagram. If no arcs cross, the structure is nested and can be drawn in the plane: <b>genus 0</b>. Any configuration that cannot be disentangled requires one more handle on the surface hosting it: pseudoknots raise the genus. The value follows from the Euler characteristic of the associated ribbon graph.",
    "home.porta1.h": "Open the software",
    "home.porta1.p": "Load a structure (<span class=\"m\">ct</span>, <span class=\"m\">bpseq</span>, dot-bracket) and get genus, genus trace, fingerprint matrix and the four diagrams — instantly, no waiting. Or start from a sequence and let the Monte Carlo predict the structure.",
    "home.porta1.v": "Go to the software →",
    "home.porta2.h": "References",
    "home.porta2.p": "The work the method rests on, from ’t Hooft's planar diagrams to the matrix models for RNA of Orland and Zee, through McGenus, the genus trace and the 2025 comparative analysis.",
    "home.porta2.v": "Go to the references →",
    "home.cosa": "What it computes",
    "home.c1.h": "Genus <span class=\"fx\">g</span>",
    "home.c1.p": "Overall topological complexity: how many handles the surface needs for the diagram to embed without crossings.",
    "home.c2.h": "Genus trace <span class=\"fx\">g(i)</span>",
    "home.c2.p": "Genus of the first <span class=\"fx\">i</span> residues. It reveals domains along the chain: where it rises, a pseudoknot closes.",
    "home.c3.h": "Fingerprint <span class=\"fx\">g<sub>ij</sub></span>",
    "home.c3.p": "Genus of every subchain between <span class=\"fx\">i</span> and <span class=\"fx\">j</span>. The full map of the internal topology.",
    "home.c4.h": "Diagrams",
    "home.c4.p": "Arc, disk, classical and double-line — the representations used in the paper, exportable as SVG.",
    "home.foot": "Python translation and web version of the original McGenus.",
    "home.foot.test": "engine self-test",
    "home.capArc": "Arc diagram of a structure with a pseudoknot ({n} nt, <b>genus {g}</b>). The blue arcs do not cross each other; the orange ones cut across them — and it is that interlocking that makes it impossible to draw the structure in the plane.",

    "hero.h1": "The topology <em>of folding</em>",
    "eq.occhiello": "The free energy the program minimises",
    "eq.leg1": "free energy of helix <span class=\"fx\">i</span>",
    "eq.leg2": "1 if the helix is in the structure, 0 otherwise",
    "eq.leg3": "topological chemical potential",
    "eq.leg4": "genus of the structure",
    "eq.mu": "The term <span class=\"fx\">μ·g</span> is what sets McGenus apart from an ordinary predictor: it puts a <b>price</b> on topological complexity. Raising <span class=\"fx\">μ</span> discourages pseudoknots, lowering it admits more of them.",
    "eq.mu2": "The link with the theory is direct: <span class=\"fx\">μ = −2k<sub>B</sub>T ln N</span>, where <span class=\"fx\">N</span> is the matrix dimension of the model. It is not a biological parameter but the regulator that orders structures by genus.",

    "th.a.h": "From planar diagrams to RNA",
    "th.a.p": "In 1974 ’t Hooft showed that the diagrams of a gauge theory order themselves by the genus of the surface they are drawn on, through the <span class=\"fx\">1/N</span> expansion. Orland and Zee (2002) carried the idea to RNA: the folding partition function becomes a matrix integral, and the terms in <span class=\"fx\">N<sup>−2g</sup></span> classify structures by topological complexity.",
    "th.b.h": "The arc diagram",
    "th.b.p": "The chain is laid along a line and each base pair becomes an arc. If no arc crosses another the structure is <b>nested</b>: it draws in the plane, genus 0. This is the regime classical predictors can handle.",
    "th.c.h": "Pseudoknots raise the genus",
    "th.c.p": "Two intersecting arcs cannot be disentangled in the plane. A handle is needed: the kissing hairpin lives on a torus, genus 1. The genus counts how many handles are required — and it is an invariant, independent of how the diagram is drawn.",
    "th.d.h": "Genus trace and fingerprint",
    "th.d.p": "The overall genus is a single number. The <b>genus trace</b> <span class=\"fx\">g(i)</span> computes it over the first <span class=\"fx\">i</span> residues: its steps mark where an interlocking closes, revealing domains. The <b>fingerprint</b> <span class=\"fx\">g<sub>ij</sub></span> extends the count to every subchain. Introduced by Zając et al. (2018), both are implemented here.",
    "th.e.h": "Predicted versus experimental",
    "th.e.p": "McGenus forms <b>canonical pairs only</b> (Watson-Crick and wobble), while the experimental genus also counts non-canonical contacts — which in tertiary structures are often precisely the ones producing the interlockings. The prediction therefore comes out <b>systematically lower</b>: an expected difference, not an error.",
    "th.e.n": "Over the 739 sequences of the 2025 comparison with an experimental reference, the mean predicted genus is 0.9 against 4.3 measured. tRNAs are the telling case: the canonical cloverleaf is nested, and it is the D-loop/T-loop tertiary contacts — non-canonical — that bring the experimental genus to about 4.",
    "th.eu.h": "How it is computed, in practice",
    "th.eu.p": "The genus is not estimated: it is counted. One builds the ribbon graph associated with the diagram and reads off its Euler characteristic, from which the genus follows at once. The program does this incrementally, arc by arc.",
    "eu.occhiello": "The measure",
    "eu.ann.vef": "vertices · edges · faces",
    "eu.ann.chi": "Euler characteristic",
    "eu.ann.g": "genus",
    "eu.ann.p": "punctures",
    "th.occhiello": "Background",
    "th.tit": "What the genus tells you, and what it does not",
    "th.1.h": "The arc diagram",
    "th.1.p": "The chain is laid out along a line and each base pair becomes an arc. If no arc crosses another, the structure is nested: it can be drawn in the plane without overlaps, and the genus is <b>0</b>.",
    "th.2.h": "Pseudoknots raise the genus",
    "th.2.p": "Two intersecting arcs cannot be disentangled in the plane. Handles are needed: each irreducible interlocking requires one, and the count of handles <i>is</i> the genus. A kissing hairpin lives on a torus, that is genus 1.",
    "th.3.h": "Genus trace: where domains close",
    "th.3.p": "The genus computed over the first <span class=\"fx\">i</span> residues, as <span class=\"fx\">i</span> varies. Its steps mark where an interlocking completes: the trace reveals the organisation of the molecule into domains, which the overall value alone conceals.",
    "th.4.h": "Fingerprint: the full map",
    "th.4.p": "The genus of <i>every</i> subchain between <span class=\"fx\">i</span> and <span class=\"fx\">j</span>. The trace is its first row; the rest of the matrix tells which portions are topologically entangled and which are not.",
    "th.5.h": "Predicted versus experimental",
    "th.5.p": "Take care when comparing the two numbers. McGenus forms <b>canonical pairs only</b> (Watson-Crick and wobble), whereas the experimental genus in databases also counts non-canonical contacts — which in tertiary structures are often precisely the ones producing the interlockings. The prediction therefore comes out <b>systematically lower</b>.",
    "th.5.n": "Over the 739 sequences of the 2025 comparison having an experimental reference: mean genus 0.9 predicted against 4.3 measured. For tRNAs the gap is stark — the canonical cloverleaf is nested, while the D-loop/T-loop tertiary contacts, non-canonical, are what brings the experimental genus to about 4.",
    "fig.pred": "predicted",
    "fig.sper": "experimental",
    "fig.g0": "no crossings · genus 0",
    "fig.g1": "crossing arcs · genus 1",
    "lim.occhiello": "Before you start",
    "lim.tit": "Reasonable limits",
    "lim.p": "Topological analysis of an already known structure is instant at any length. It is <b>prediction</b> that costs: the number of Monte Carlo steps grows with the number of candidate helices, which in turn grows with the sequence.",
    "lim.th1": "length", "lim.th2": "topological analysis", "lim.th3": "prediction here",
    "lim.r1": "up to 50 nt", "lim.r1b": "instant", "lim.r1c": "a few seconds",
    "lim.r2": "50 – 120 nt", "lim.r2b": "instant", "lim.r2c": "half a minute to a few minutes",
    "lim.r3": "120 – 250 nt", "lim.r3b": "instant", "lim.r3c": "several minutes, with patience",
    "lim.r4": "beyond 250 nt", "lim.r4b": "instant", "lim.r4c": "not available in the browser",
    "lim.nota": "Beyond 250 nt the Python package run locally is the way: a 522 nt sequence takes about 25 minutes on a laptop. If you already have the structure (from the PDB or a database), load it directly: genus, trace, fingerprint and diagrams come out at once, at any length.",
    "lim.maxgenus": "A practical warning: the <b>maximum genus</b> parameter caps the search. Leave it too low on a long sequence and the result hits the ceiling, measuring the constraint rather than the molecule. As an order of magnitude, the experimental genus grows by roughly 0.05 per nucleotide.",

    "app.h.input": "Structure or sequence",
    "app.ph.seq": "Paste an RNA sequence (A, C, G, U)\nor drop a .ct / .bpseq / dot-bracket / FASTA file here.\n\nWith a structure the analysis is instant.\nWith a sequence alone, prediction is required (slower).",
    "app.drop": "drop the file to import it",
    "app.btn.file": "import file…",
    "app.btn.exStruct": "example: structure",
    "app.btn.exSeq": "example: sequence",
    "app.btn.runStruct": "Analyse the structure",
    "app.h.fold": "Structure prediction",
    "app.lb.genpen": "genus penalty (µ)",
    "app.lb.maxgenus": "maximum genus",
    "app.lb.nsub": "no. of suboptimals",
    "app.lb.sph": "MC steps / helix",
    "app.opt.sph1000": "1000 (recommended)",
    "app.opt.sph3000": "3000 (as the original)",
    "app.btn.runFold": "Predict the structure",
    "app.btn.abort": "Stop",
    "app.h.come": "How it works",
    "app.come1": "<b>Genus, trace, fingerprint and diagrams</b> run entirely here in the browser, in JavaScript: they are instant and need no server.",
    "app.come2": "<b>Structure prediction</b> is a different matter: it runs the actual McGenus Python code in the browser through Pyodide (~15 MB downloaded on the first prediction, then cached). Hence the limit to short sequences.",

    "app.h.an": "Analyses to run",
    "app.an.trace": "genus trace",
    "app.an.fp": "fingerprint matrix",
    "app.an.dig": "diagrams",
    "app.an.nota": "Untick what you do not need to keep the page light. In prediction, skipping the fingerprint saves time on long sequences.",
    "app.h.ris": "Result",
    "app.lb.dbn": "dot-bracket notation",
    "app.h.rank": "Suboptimal structures",
    "app.th.rank": "rank", "app.th.F": "F (kcal/mol)",
    "app.th.genus": "genus", "app.th.pairs": "pairs",
    "app.h.dig": "Diagrams",
    "app.tab.arc": "arc", "app.tab.disk": "disk",
    "app.tab.classical": "classical", "app.tab.double_line": "double line",
    "app.h.tp": "Two-point genus",
    "app.tp.desc": "genus of the subchain between <b id=\"tpI\">1</b> and <b id=\"tpJ\">1</b>",
    "app.tp.all": "whole chain",
    "app.lb.tpi": "left endpoint i", "app.lb.tpj": "right endpoint j",
    "app.tp.cap": "Moving the sliders reads the genus of any stretch of the chain, that is the (i, j) entry of the fingerprint matrix. With i = 1 you recover the genus trace.",
    "app.h.trace": "Genus trace",
    "app.h.fp": "Fingerprint matrix",
    "app.st.genus": "genus", "app.st.len": "length",
    "app.st.F": "F kcal/mol", "app.st.pairs": "pairs", "app.st.hel": "helipoints",
    "app.dl.dbn": "dot-bracket", "app.dl.trace": "trace (CSV)",
    "app.dl.fp": "fingerprint (CSV)", "app.dl.svg": "download SVG",
    "app.res": "residues", "app.pairsIn": "internal pairs",

    "msg.noSeq": "No sequence recognised.",
    "msg.multi": "The file holds {n} records: the first one is used (<b>{nome}</b>). Load the others separately.",
    "msg.conStruct": "already contains a structure ({n} pairs): analysis is instant.",
    "msg.soloSeq": "sequence only: prediction required.",
    "msg.troppoLunga": "<b>{n} nt: too long for the browser.</b> Beyond {max} nt prediction would take too long. Download the Python package and run it locally; topological analysis remains available here if you load an already determined structure.",
    "msg.stima": "{n} nt. The first prediction downloads ~15 MB (Pyodide), then it stays cached. Rough estimate: {t}.",
    "msg.stima.veloce": "a few seconds",
    "msg.stima.medio": "about a minute",
    "msg.stima.lento": "several minutes",
    "msg.daStruttura": "Topology of the <b>imported structure</b>: no prediction was run. This is the useful case for comparing experimental data with predictions.",
    "msg.interrotta": "Prediction stopped after {t}.",
    "msg.avvisi": "<b>Warnings about the sequence</b>",
    "fase.eliche": "generating helices…",
    "fase.compatibilita": "compatibility matrix…",
    "fase.montecarlo": "Monte Carlo",
    "fase.fingerprint": "fingerprint matrix…",
    "fase.avvio": "starting…",
    "prog.inCorso": "prediction running…",

    "dia.arc": "Arc (stretching) diagram: the backbone is a straight line and each base pair an arc. Crossing arcs are pseudoknots and contribute to the genus.",
    "dia.disk": "Disk diagram: bases lie on the circle and pairs are chords. The genus is the least number of handles of the surface in which the diagram embeds without crossings.",
    "dia.classical": "Classical diagram: a relaxed layout reproducing the usual drawing with stems and loops; crossing contacts remain visible.",
    "dia.double_line": "Double-line (fatgraph) notation: each strand is doubled into a ribbon. Counting vertices, edges and faces gives χ = V − E + F = 2 − 2g − p.",
    "cap.trace": "Genus of the subchain between the first and the i-th residue.",
    "cap.traceEns": "Genus of the subchain between the first and the i-th residue. As in Fig. 6 of the paper the trace is a <b>statistical ensemble</b>: min–max band over the suboptimals, dashed = mean, orange = mode, thick line = selected structure.",
    "cap.fp": "Genus of the subchain between residue i (row) and j (column). Maximum value: {g}. Hover to read g(i,j).",

    "bib.tit": "References",
    "bib.tag": "The theoretical and computational works the method rests on, in the order the line of research developed.",
    "bib.s1": "Planar diagrams and matrix models",
    "bib.s1i": "The method originates in theoretical physics: the idea that a diagram can be classified by genus comes from the 1/N expansion of gauge theories.",
    "bib.s2": "From matrix models to RNA folding",
    "bib.s2i": "Orland and Zee carry the 1/N expansion over to RNA: the genus becomes the parameter ordering pseudoknots by complexity.",
    "bib.s3": "Topological classification and prediction algorithms",
    "bib.s3i": "Theory becomes software: from classifying structures to the algorithms that predict them, up to McGenus.",
    "bib.s4": "Combinatorics and topological theory of RNA",
    "bib.s4i": "The mathematical side: spaces of structures, filtrations by genus, topological recursion on chord diagrams.",
    "bib.s5": "Genus trace, fingerprint and comparative analysis",
    "bib.s5i": "The generalisations of the genus to a function of position along the chain, and the systematic comparison between prediction and experiment.",
    "bib.s6": "Pseudoknots, structural context and tools",
    "bib.s6i": "The biological surroundings and related tools for pseudoknots and structure representation.",
    "bib.p.orland": "The founding work: the RNA partition function as a matrix integral.",
    "bib.p.mcgenus": "The original C++ software: parallel tempering over helipoints with a genus penalty. It is the code translated in this version.",
    "bib.p.turner": "The Turner energy rules used by the model.",
    "bib.p.zajac": "Introduces the genus trace and the fingerprint matrix, both implemented here.",
    "bib.p.rubach": "The database of experimental genus values used as reference in the 2025 comparison.",
    "bib.p.cg": "Compares McGenus predictions with experimental genus values over 1147 sequences; it is the work behind this version.",
  },
};

const CHIAVE_MEM = "mcgenus.lingua";

/** Lingua corrente: memorizzata, altrimenti dedotta dal browser. */
export function linguaCorrente() {
  const memo = localStorage.getItem(CHIAVE_MEM);
  if (memo === "it" || memo === "en") return memo;
  return (navigator.language || "en").toLowerCase().startsWith("it") ? "it" : "en";
}

/** Testo tradotto; {segnaposto} sostituiti da ``vars``. */
export function t(chiave, vars) {
  const l = linguaCorrente();
  let s = (DIZ[l] && DIZ[l][chiave]) ?? DIZ.it[chiave] ?? chiave;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}

/** Applica le traduzioni a tutti gli elementi con data-i18n. */
export function applica() {
  const l = linguaCorrente();
  document.documentElement.lang = l;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.innerHTML = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-attr]").forEach(el => {
    for (const coppia of el.dataset.i18nAttr.split(",")) {
      const [attr, chiave] = coppia.split(":").map(s => s.trim());
      el.setAttribute(attr, t(chiave));
    }
  });
  const tit = document.querySelector("[data-i18n-title]");
  if (tit) document.title = t(tit.dataset.i18nTitle);
  document.dispatchEvent(new CustomEvent("linguacambiata", { detail: { lingua: l } }));
}

/** Collega il pulsante di cambio lingua e applica la lingua iniziale. */
export function init(idPulsante = "btnLingua") {
  const b = document.getElementById(idPulsante);
  if (b) {
    b.onclick = () => {
      localStorage.setItem(CHIAVE_MEM, linguaCorrente() === "it" ? "en" : "it");
      applica();
      b.textContent = t("lingua.altra");
    };
  }
  applica();
  if (b) b.textContent = t("lingua.altra");
}
