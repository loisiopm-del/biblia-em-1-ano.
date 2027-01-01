(() => {
  const bookNames = [
    ["Gênesis",["Genesis"]],["Êxodo",["Exodo","Exodus"]],["Levítico",["Levitico"]],["Números",["Numeros"]],["Deuteronômio",["Deuteronomio"]],["Josué",["Josue"]],["Juízes",["Juizes"]],["Rute",["Ruth"]],["1 Samuel",["I Samuel"]],["2 Samuel",["II Samuel"]],["1 Reis",["I Reis"]],["2 Reis",["II Reis"]],["1 Crônicas",["I Cronicas","1 Cronicas"]],["2 Crônicas",["II Cronicas","2 Cronicas"]],["Esdras",[]],["Neemias",[]],["Ester",["Esther"]],["Jó",["Jo"]],["Salmos",["Psalmo","Salmo"]],["Provérbios",["Proverbios"]],["Eclesiastes",["Ecclesiastes"]],["Cantares",["Cantico dos Canticos"]],["Isaías",["Isaias"]],["Jeremias",[]],["Lamentações",["Lamentacoes de Jeremias"]],["Ezequiel",[]],["Daniel",[]],["Oseias",[]],["Joel",[]],["Amós",["Amos"]],["Obadias",[]],["Jonas",[]],["Miqueias",[]],["Naum",["Nahum"]],["Habacuque",["Habacuc"]],["Sofonias",[]],["Ageu",["Aggeo"]],["Zacarias",["Zacharias"]],["Malaquias",["Malachias"]],["Mateus",["S. Mattheus","S. Matheus","Mattheus"]],["Marcos",["S. Marcos"]],["Lucas",["S. Lucas"]],["João",["S. Joao"]],["Atos",["Actos"]],["Romanos",[]],["1 Coríntios",["I Corinthios","1 Corinthios"]],["2 Coríntios",["II Corinthios","2 Corinthios"]],["Gálatas",["Galatas"]],["Efésios",["Ephesios"]],["Filipenses",["Philippenses"]],["Colossenses",[]],["1 Tessalonicenses",["I Thessalonicenses"]],["2 Tessalonicenses",["II Thessalonicenses"]],["1 Timóteo",["I Timotheo"]],["2 Timóteo",["II Timotheo"]],["Tito",[]],["Filemom",["Philemon"]],["Hebreus",[]],["Tiago",["S. Thiago","Thiago"]],["1 Pedro",["I S. Pedro","I Pedro"]],["2 Pedro",["II S. Pedro","II Pedro"]],["1 João",["I S. Joao","I Joao"]],["2 João",["II S. Joao","II Joao"]],["3 João",["III S. Joao","III Joao"]],["Judas",["S. Judas"]],["Apocalipse",["Apocalypse"]]
  ];
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
  const names = new Map();
  for (const [canonical, aliases] of bookNames) {
    names.set(norm(canonical),canonical);
    for (const alias of aliases) names.set(norm(alias),canonical);
  }
  const wordFixes = [
    [/Moys[eé]s/gi,"Moisés"],
    [/Achab/gi,"Acabe"],
    [/Babylonia/gi,"Babilônia"],
    [/Apocalypse/gi,"Apocalipse"]
  ];
  // Conversões ortográficas pontuais da Almeida 1911; preserva o vocabulário.
  const spellingFixes = [
    ["alliança","aliança"],["alliado","aliado"],["alliada","aliada"],["alliados","aliados"],["alliadas","aliadas"],
    ["alliar","aliar"],["alliou","aliou"],["alliviar","aliviar"],["allivia","alivia"],
    ["Christo","Cristo"],["christão","cristão"],["christãos","cristãos"],["christos","cristos"],
    ["chronicas","crônicas"],["chronista","cronista"],["creou","criou"],["creára","criara"],["creação","criação"],["creatura","criatura"],["creaturas","criaturas"],
    ["fructo","fruto"],["fructos","frutos"],["sancto","santo"],["sanctos","santos"],["sanctuario","santuário"],["sanctuarios","santuários"],
    ["propheta","profeta"],["prophetas","profetas"],["prophetiza","profetiza"],["prophetizar","profetizar"],
    ["valle","vale"],["valles","vales"],["pae","pai"],["paes","pais"],["tambem","também"],
    ["Josaphat","Josafá"],["Abrahão","Abraão"],["cincoenta","cinquenta"],
    ["amarello","amarelo"],["anno","ano"],["annos","anos"],
    ["elle","ele"],["ellas","elas"],["elles","eles"],
    ["n'elle","nele"],["n'ella","nela"],["d'elle","dele"],["d'ellas","delas"],["d'elles","deles"]
  ];
  function replaceSpelling(value, from, to) {
    const re=new RegExp("(^|[^A-Za-zÀ-ÿ])("+from+")(?=$|[^A-Za-zÀ-ÿ])","gi");
    return value.replace(re,(full,prefix,match)=>{
      const converted=match===match.toUpperCase()?to.toUpperCase():match[0]===match[0].toUpperCase()?to[0].toUpperCase()+to.slice(1):to;
      return prefix+converted;
    });
  }
  function normalize(html) {
    let value=String(html||"");
    for(const [from,to] of spellingFixes)value=replaceSpelling(value,from,to);
    value=value.replace(/<h3>(.*?)<\/h3>/g,(full,title)=>{
      const m=title.match(/^(.*?)\s+(\d+)(\s*[—–-].*)?$/);
      if(!m)return full;
      const canonical=names.get(norm(m[1]));
      return canonical ? "<h3>"+canonical+" "+m[2]+(m[3]||"")+"</h3>" : full;
    });
    for(const [pattern,replacement] of wordFixes)value=value.replace(pattern,replacement);
    return value;
  }
  if(window.BIBLE_READINGS)for(const key of Object.keys(window.BIBLE_READINGS))window.BIBLE_READINGS[key]=normalize(window.BIBLE_READINGS[key]);
  if(window.BIBLE_MISSING_CHAPTERS)for(const key of Object.keys(window.BIBLE_MISSING_CHAPTERS))window.BIBLE_MISSING_CHAPTERS[key]=normalize(window.BIBLE_MISSING_CHAPTERS[key]);
  window.BIBLE_TEXT_NORMALIZATION={books:bookNames.length,applied:true};
})();