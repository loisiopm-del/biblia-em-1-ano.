(() => {
  const bookDefs = [
    ["Gênesis",50,["genesis"]],["Êxodo",40,["exodo","exodus"]],["Levítico",27,["levitico"]],["Números",36,["numeros"]],["Deuteronômio",34,["deuteronomio"]],["Josué",24,["josue"]],["Juízes",21,["juizes","juizes"]],["Rute",4,["ruth","rute"]],["1 Samuel",31,["i samuel","1 samuel"]],["2 Samuel",24,["ii samuel","2 samuel"]],["1 Reis",22,["i reis","1 reis"]],["2 Reis",25,["ii reis","2 reis"]],["1 Crônicas",29,["1 cronicas","i cronicas"]],["2 Crônicas",36,["2 cronicas","ii cronicas"]],["Esdras",10,["esdras"]],["Neemias",13,["neemias"]],["Ester",10,["esther","ester"]],["Jó",42,["jo"]],["Salmos",150,["psalmo","salmo","salmos"]],["Provérbios",31,["proverbios"]],["Eclesiastes",12,["ecclesiastes","eclesiastes"]],["Cantares",8,["cantico dos canticos","cantares"]],["Isaías",66,["isaias"]],["Jeremias",52,["jeremias"]],["Lamentações",5,["lamentacoes de jeremias","lamentacoes"]],["Ezequiel",48,["ezequiel"]],["Daniel",12,["daniel"]],["Oseias",14,["oseas"]],["Joel",3,["joel"]],["Amós",9,["amos"]],["Obadias",1,["obadias"]],["Jonas",4,["jonas"]],["Miqueias",7,["miqueas"]],["Naum",3,["nahum","naum"]],["Habacuque",3,["habacuc","habacuque"]],["Sofonias",3,["sofonias"]],["Ageu",2,["aggeo","ageu"]],["Zacarias",14,["zacharias","zacarias"]],["Malaquias",4,["malachias","malaquias"]],["Mateus",28,["s mattheus","s matheus","mateus","matheus"]],["Marcos",16,["s marcos","marcos"]],["Lucas",24,["s lucas","lucas"]],["João",21,["s joao","joao"]],["Atos",28,["actos","atos"]],["Romanos",16,["romanos"]],["1 Coríntios",16,["i corinthios","1 corinthios","1 corintios"]],["2 Coríntios",13,["ii corinthios","2 corinthios","2 corintios"]],["Gálatas",6,["galatas"]],["Efésios",6,["ephesios","efesios"]],["Filipenses",4,["philippenses","filipenses"]],["Colossenses",4,["colossenses"]],["1 Tessalonicenses",5,["i thessalonicenses","1 thessalonicenses"]],["2 Tessalonicenses",3,["ii thessalonicenses","2 thessalonicenses"]],["1 Timóteo",6,["i timotheo","1 timotheo","1 timoteo"]],["2 Timóteo",4,["ii timotheo","2 timotheo","2 timoteo"]],["Tito",3,["tito"]],["Filemom",1,["philemon","filemom"]],["Hebreus",13,["hebreos","hebreus"]],["Tiago",5,["s thiago","thiago","tiago"]],["1 Pedro",5,["i s pedro","i pedro","1 pedro"]],["2 Pedro",3,["ii s pedro","ii pedro","2 pedro"]],["1 João",5,["i s joao","i joao","1 joao"]],["2 João",1,["ii s joao","ii joao","2 joao"]],["3 João",1,["iii s joao","iii joao","3 joao"]],["Judas",1,["s judas","judas"]],["Apocalipse",22,["apocalypse","apocalypsis","apocalipse"]]
  ];
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
  const index = new Map();
  let base = 0;
  for (const [name,count,aliases] of bookDefs) {
    index.set(norm(name),{base,count,name});
    for (const alias of aliases) index.set(norm(alias),{base,count,name});
    base += count;
  }
  const total = base;
  function locate(title) {
    const m = title.match(/^(.*?)\s+(\d+)(?:\s*[—–-].*)?$/);
    if (!m) return null;
    const prefix = norm(m[1]), chapter = Number(m[2]);
    const found = index.get(prefix);
    if (!found || chapter < 1 || chapter > found.count) return null;
    return {position:found.base+chapter,chapter,name:found.name};
  }
  const chapters = new Map();
  const unknownTitles = [];
  const duplicates = [];
  const invalidVerseSequences = [];
  let verseSequencesChecked = 0;
  const sourceStats = {scheduled:0,missing:0};
  function collect(html, source) {
    const sourceHtml = String(html || "");
    const headingPattern = /<h3\b[^>]*>([\s\S]*?)<\/h3>/gi;
    const headings = [...sourceHtml.matchAll(headingPattern)];
    for (let i = 0; i < headings.length; i++) {
      const heading = headings[i];
      const title = heading[1].replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim();
      const chunk = sourceHtml.slice(heading.index, i + 1 < headings.length ? headings[i + 1].index : sourceHtml.length);
      const loc = title && locate(title);
      if (!loc) {
        unknownTitles.push({source,title:title || "(título vazio)"});
        continue;
      }
      const verseNumbers = [...chunk.matchAll(/<b>\\s*(\\d+)\\.\\s*<\\/b>/gi)].map(m => Number(m[1]));
      verseSequencesChecked++;
      if (!verseNumbers.length || verseNumbers.some((number, index) => number !== index + 1)) {
        invalidVerseSequences.push({chapter:loc.position,title,verseCount:verseNumbers.length,firstInvalid:verseNumbers.find((number,index) => number !== index + 1) ?? null});
      }
      const previous = chapters.get(loc.position);
      if (previous) {
        duplicates.push({chapter:loc.position,title,firstSource:previous.source,secondSource:source});
        if (previous.html.length >= chunk.length) continue;
      }
      const suffix = (title.match(/\s*[—–-].*$/) || [""])[0];
      const canonicalChunk = chunk.replace(/^<h3>.*?<\/h3>/, "<h3>" + loc.name + " " + loc.chapter + suffix + "</h3>").trim();
      chapters.set(loc.position,{html:canonicalChunk,source});
    }
  }
  for (const [key,html] of Object.entries(window.BIBLE_READINGS || {})) {
    sourceStats.scheduled++;
    collect(html,"BIBLE_READINGS["+key+"]");
  }
  for (const [key,html] of Object.entries(window.BIBLE_MISSING_CHAPTERS || {})) {
    sourceStats.missing++;
    collect(html,"BIBLE_MISSING_CHAPTERS["+key+"]");
  }
  const missing = [];
  for (let n=1;n<=total;n++) if (!chapters.has(n)) missing.push(n);
  const auditBase = {expectedChapters:total,chaptersFound:chapters.size,sourceStats,missing,unknownTitles,duplicates,verseSequencesChecked,invalidVerseSequences};
  if (chapters.size !== total || missing.length || unknownTitles.length || duplicates.length || invalidVerseSequences.length || verseSequencesChecked !== total) {
    window.BIBLE_REBUILD_ERROR = auditBase;
    window.BIBLE_READINGS_AUDIT = {...auditBase,verified:false,days:0};
    console.error("Reorganização cancelada: auditoria incompleta",window.BIBLE_REBUILD_ERROR);
    return;
  }
  const rebuilt = {};
  const chapterCounts = [];
  for (let day=1;day<=365;day++) {
    const start=Math.floor((day-1)*total/365)+1;
    const end=Math.floor(day*total/365);
    const parts=[];
    for(let n=start;n<=end;n++) parts.push(chapters.get(n).html);
    rebuilt[day]=parts.join("\n");
    chapterCounts.push(end-start+1);
  }
  window.BIBLE_READINGS=rebuilt;
  window.BIBLE_REBUILD_ERROR=null;
  window.BIBLE_READINGS_AUDIT={
    ...auditBase,
    verified:true,
    days:Object.keys(rebuilt).length,
    chapterCounts,
    firstChapter:chapters.get(1).html.match(/^<h3>(.*?)<\/h3>/)[1],
    lastChapter:chapters.get(total).html.match(/^<h3>(.*?)<\/h3>/)[1]
  };
  console.info("Cronograma bíblico validado e reorganizado:",window.BIBLE_READINGS_AUDIT);
})();
