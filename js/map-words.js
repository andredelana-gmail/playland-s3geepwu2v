// Words for the parts of the workshop, and for the big challenge at the end of every world of a game.
{
  const SAY = {
    ch_go: ['Grande desafio! Esta fase é mais difícil, mas dá o dobro de peças e um cristal.', 'Big challenge! This stage is harder, but it gives twice the parts and a crystal.', 'Große Herausforderung! Diese Stufe ist schwerer, aber sie bringt doppelt so viel Material und einen Kristall.'],
    wk_from: ['Cada jogo dá uma peça diferente. Toque na peça que falta para ir ao jogo certo!', 'Every game gives a different part. Tap the part you need to go to the right game!', 'Jedes Spiel bringt anderes Material. Tippe auf das, was dir fehlt, und du kommst zum richtigen Spiel!'],
  };
  const UI = {
    pt: { challenge: 'Grande desafio!', chWon: 'Desafio vencido!', partNames: ['madeira', 'parafusos', 'tinta', 'cristais', 'rodas', 'linha', 'pilhas'], workText: 'Cada jogo dá uma peça diferente. Toque na peça que falta para ir ao jogo dela!' },
    en: { challenge: 'Big challenge!', chWon: 'Challenge won!', partNames: ['wood', 'bolts', 'paint', 'crystals', 'wheels', 'thread', 'batteries'], workText: 'Every game gives a different part. Tap the part you need to go to its game!' },
    de: { challenge: 'Große Herausforderung!', chWon: 'Geschafft!', partNames: ['Holz', 'Schrauben', 'Farbe', 'Kristalle', 'Räder', 'Garn', 'Batterien'], workText: 'Jedes Spiel bringt anderes Material. Tippe auf das, was dir fehlt!' },
  };
  PP.LANGS.forEach((l, i) => { for (const [k, t] of Object.entries(SAY)) { PP.SAY[l][k] = t[i]; PP.PART[k] = 'map'; } Object.assign(PP.UI[l], UI[l]); });
}
