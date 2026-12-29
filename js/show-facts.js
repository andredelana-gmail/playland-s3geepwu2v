// The questions of the Rescue Show. Three new ones per world, in order; older ones come back in between.
// [id, right pictures, wrong pictures, question pt | en | de, reason pt | en | de]
// Questions are spoken, because the child cannot read them. The reason is spoken only after a wrong answer.
PP.FACTS = [
  ['fly', '🐝 🦋 🦅 🦉 🦜 🦇', '🐘 🐢 🐷 🐟 🐍 🐶', 'Quem sabe voar?|Who can fly?|Wer kann fliegen?', 'Quem voa tem asas.|Animals that fly have wings.|Wer fliegt, hat Flügel.'],
  ['water', '🐟 🐙 🐬 🦈 🐳 🐠', '🦁 🐔 🐰 🐴 🐵 🦋', 'Quem mora na água?|Who lives in the water?|Wer lebt im Wasser?', 'Este animal nada e vive no mar.|This animal swims and lives in the sea.|Dieses Tier schwimmt und lebt im Meer.'],
  ['egg', '🐔 🐢 🐍 🦆 🐧 🐊', '🐶 🐱 🐴 🐘 🐰 🐷', 'Quem nasce de um ovo?|Who hatches from an egg?|Wer schlüpft aus einem Ei?', 'Aves, cobras e tartarugas põem ovos.|Birds, snakes and turtles lay eggs.|Vögel, Schlangen und Schildkröten legen Eier.'],

  ['see', '👁️', '👂 👃 🦷 👅', 'Com o que a gente vê?|What do we see with?|Womit sehen wir?', 'A gente vê com os olhos.|We see with our eyes.|Wir sehen mit den Augen.'],
  ['hear', '👂', '👁️ 👃 🦷 👅', 'Com o que a gente ouve?|What do we hear with?|Womit hören wir?', 'A gente ouve com as orelhas.|We hear with our ears.|Wir hören mit den Ohren.'],
  ['smell', '👃', '👁️ 👂 🦷 ✋', 'Com o que a gente sente cheiro?|What do we smell with?|Womit riechen wir?', 'O nariz sente os cheiros.|Your nose smells things.|Die Nase riecht alles.'],

  ['tree', '🍎 🍒 🍊 🍐 🥥', '🥕 🍄 🧀 🥚 🍞', 'O que nasce em uma árvore?|What grows on a tree?|Was wächst an einem Baum?', 'Muitas frutas crescem em árvores.|Many fruits grow on trees.|Viele Früchte wachsen an Bäumen.'],
  ['under', '🥕 🥔 🧅', '🍎 🍇 🍒 🌽 🍊', 'O que cresce debaixo da terra?|What grows under the ground?|Was wächst unter der Erde?', 'Esta parte da planta fica escondida na terra.|This part of the plant hides in the soil.|Dieser Teil der Pflanze steckt in der Erde.'],
  ['need', '💧 ☀️', '🍕 🧦 🍬 🎸 🥤', 'Do que uma planta precisa para crescer?|What does a plant need to grow?|Was braucht eine Pflanze zum Wachsen?', 'Plantas precisam de água e de luz.|Plants need water and light.|Pflanzen brauchen Wasser und Licht.'],

  ['night', '🦉 🦇', '🐔 🐝 🦋 🐵', 'Quem fica acordado à noite?|Who is awake at night?|Wer ist nachts wach?', 'Este animal dorme de dia e voa à noite.|This animal sleeps by day and flies at night.|Dieses Tier schläft am Tag und fliegt in der Nacht.'],
  ['milk', '🐮 🐐', '🐔 🐝 🐍 🦆 🐸', 'Quem dá leite para a gente beber?|Who gives us milk to drink?|Wer gibt uns Milch zum Trinken?', 'O leite vem da vaca e da cabra.|Milk comes from cows and goats.|Milch kommt von Kühen und Ziegen.'],
  ['honey', '🐝', '🦋 🐞 🐜 🐛', 'Quem faz o mel?|Who makes honey?|Wer macht den Honig?', 'As abelhas fazem mel com o néctar das flores.|Bees make honey from the nectar of flowers.|Bienen machen Honig aus dem Nektar der Blumen.'],

  ['rain', '☂️', '🕶️ 🪁 🩴 🍦', 'Está chovendo! O que ajuda?|It is raining! What helps?|Es regnet! Was hilft?', 'O guarda-chuva não deixa a água passar.|An umbrella keeps the water out.|Der Regenschirm hält das Wasser ab.'],
  ['hot', '🩳 🩴 🕶️', '🧤 🧣 🧥', 'Está muito calor! O que você veste?|It is very hot! What do you put on?|Es ist sehr heiß! Was ziehst du an?', 'No calor, a gente usa roupa leve.|When it is hot, we wear light clothes.|Bei Hitze ziehen wir leichte Sachen an.'],
  ['cold', '🧤 🧣 🧥', '🩳 🩴 🕶️', 'Está nevando! O que você veste?|It is snowing! What do you put on?|Es schneit! Was ziehst du an?', 'Roupa grossa guarda o calor do corpo.|Thick clothes keep your body heat in.|Dicke Kleidung hält den Körper warm.'],

  ['fire', '🔥 🌋 ☀️', '🍦 🧊 ⛄ ❄️', 'O que é muito quente?|What is very hot?|Was ist sehr heiß?', 'Fogo, lava e o Sol são muito quentes.|Fire, lava and the Sun are very hot.|Feuer, Lava und die Sonne sind sehr heiß.'],
  ['ice', '🍦 🧊 ⛄ ❄️', '🔥 🌋 ☕ ☀️', 'O que é gelado?|What is icy cold?|Was ist eiskalt?', 'Gelo é água muito, muito fria.|Ice is very, very cold water.|Eis ist ganz, ganz kaltes Wasser.'],
  ['melt', '🍦 🧊 ⛄ 🍫', '🪨 🔑 🧱 🥄', 'O que derrete no sol?|What melts in the sun?|Was schmilzt in der Sonne?', 'Com o calor, o gelo vira água.|Heat turns ice into water.|Durch Wärme wird Eis zu Wasser.'],

  ['float', '🪵 🛶 🦆 🪶 ⛵', '🪨 🔑 🪙 ⚓ 🔩', 'O que fica em cima da água?|What floats on water?|Was schwimmt auf dem Wasser?', 'Madeira e penas flutuam.|Wood and feathers float.|Holz und Federn schwimmen oben.'],
  ['sink', '🪨 🔑 🪙 ⚓ 🔩', '🪵 🪶 🎈 ⛵ 🦆', 'O que afunda na água?|What sinks in water?|Was geht im Wasser unter?', 'Pedra e metal afundam.|Stone and metal sink.|Steine und Metall gehen unter.'],
  ['light', '🪶 🎈 🍃', '🪨 🧱 🐘 🔨', 'O que é bem levinho?|What is very light?|Was ist ganz leicht?', 'Isto é tão leve que o vento leva.|This is so light that the wind carries it away.|Das ist so leicht, dass der Wind es wegträgt.'],

  ['sky', '🌙 ⭐', '☀️ 🌈 🦋', 'O que brilha no céu à noite?|What shines in the sky at night?|Was leuchtet nachts am Himmel?', 'À noite a gente vê a Lua e as estrelas.|At night we see the Moon and the stars.|Nachts sehen wir den Mond und die Sterne.'],
  ['earth', '🌍', '🪐 🌙 ☀️ ⭐', 'Em que planeta a gente mora?|Which planet do we live on?|Auf welchem Planeten leben wir?', 'A gente mora na Terra, o planeta azul.|We live on Earth, the blue planet.|Wir leben auf der Erde, dem blauen Planeten.'],
  ['space', '🚀 🛰️', '🚗 🚲 ⛵ 🚂 🚌', 'O que vai para o espaço?|What goes into space?|Was fliegt in den Weltraum?', 'Só um foguete tem força para chegar ao espaço.|Only a rocket is strong enough to reach space.|Nur eine Rakete ist stark genug für den Weltraum.'],

  ['plants', '🐰 🐴 🐘 🦒 🐑', '🦁 🐊 🦈 🐍 🦅', 'Quem come só plantas?|Who eats only plants?|Wer frisst nur Pflanzen?', 'Este animal come folhas e capim.|This animal eats leaves and grass.|Dieses Tier frisst Blätter und Gras.'],
  ['shell', '🐢 🐌 🦀', '🐍 🐸 🐱 🐟', 'Quem leva uma casca dura no corpo?|Who wears a hard shell?|Wer trägt einen harten Panzer?', 'A casca dura protege o animal.|The hard shell protects the animal.|Der harte Panzer schützt das Tier.'],
  ['six', '🐝 🐜 🦋 🐞', '🐶 🐙 🐍 🐦', 'Quem tem seis patas?|Who has six legs?|Wer hat sechs Beine?', 'Todos os insetos têm seis patas.|All insects have six legs.|Alle Insekten haben sechs Beine.'],

  ['magnet', '🔩 🔨 🔧 📎', '🪵 🧦 🍎 🪶 🧽', 'O que gruda no ímã?|What sticks to a magnet?|Was bleibt am Magneten hängen?', 'O ímã puxa o ferro.|A magnet pulls iron.|Ein Magnet zieht Eisen an.'],
  ['break', '🥚 🪞 💡', '🔨 🧸 🧦 🏀', 'O que quebra se cair no chão?|What breaks if you drop it?|Was geht kaputt, wenn es hinfällt?', 'Vidro e casca de ovo são frágeis.|Glass and eggshell are fragile.|Glas und Eierschalen sind zerbrechlich.'],
  ['bounce', '🏀 ⚽ 🎾', '🥚 🪨 🧱 🧸', 'O que quica no chão?|What bounces?|Was springt vom Boden hoch?', 'A bola tem ar dentro, por isso ela quica.|A ball is full of air, so it bounces.|Im Ball ist Luft, darum springt er hoch.'],

  ['glow', '💡 🔦 🕯️ 🔥', '🧦 🪨 🥄 🍎', 'O que ilumina o escuro?|What lights up the dark?|Was macht das Dunkle hell?', 'Isto faz a sua própria luz.|This makes its own light.|Das macht sein eigenes Licht.'],
  ['loud', '🥁 🎺 🔔 🚒', '🪶 🍃 🧸 🧦', 'O que faz muito barulho?|What is very loud?|Was ist sehr laut?', 'O som é o ar tremendo.|Sound is air that shakes.|Ein Ton ist Luft, die zittert.'],
  ['power', '💡 📺 💻', '🚲 🕯️ 📖 ⚽', 'O que precisa de eletricidade?|What needs electricity?|Was braucht Strom?', 'A eletricidade liga as luzes e as telas.|Electricity powers lights and screens.|Strom lässt Lampen und Bildschirme leuchten.'],

  ['cloud', '☁️', '🌳 🏠 🌙 🪨', 'De onde vem a chuva?|Where does rain come from?|Woher kommt der Regen?', 'As nuvens são feitas de gotinhas de água.|Clouds are made of tiny water drops.|Wolken bestehen aus winzigen Wassertropfen.'],
  ['alive', '🌳 🐶 🌻 🐛 🐟', '🪨 🚗 🧸 ⚽ 🪑', 'O que está vivo?|What is alive?|Was lebt?', 'Os seres vivos crescem e se alimentam. As plantas também!|Living things grow and need food. Plants do, too!|Lebewesen wachsen und brauchen Nahrung. Pflanzen auch!'],
  ['freeze', '🧊', '🔥 ☁️ 🍬 🥄', 'O que a água vira no congelador?|What does water become in the freezer?|Was wird aus Wasser im Gefrierfach?', 'No frio, a água fica dura: ela vira gelo.|In the cold, water gets hard: it turns to ice.|In der Kälte wird Wasser hart: Es wird zu Eis.'],

  ['teeth', '🪥', '🍬 🍭 🍫 🥤', 'O que cuida dos seus dentes?|What keeps your teeth healthy?|Was hält deine Zähne gesund?', 'A escova tira o açúcar dos dentes.|Brushing takes the sugar off your teeth.|Die Zahnbürste putzt den Zucker weg.'],
  ['soap', '🧼', '🍬 🎨 🥄 🍞', 'O que tira os germes das mãos?|What washes germs off your hands?|Was wäscht Keime von den Händen?', 'O sabão leva os germes embora.|Soap washes the germs away.|Seife spült die Keime weg.'],
  ['strong', '🥦 🍎 🥕 🐟', '🍬 🍭 🍩 🥤', 'O que deixa o corpo forte?|What makes your body strong?|Was macht den Körper stark?', 'Verduras, frutas e peixe têm vitaminas.|Vegetables, fruit and fish have vitamins.|In Gemüse, Obst und Fisch stecken Vitamine.'],

  ['dino', '🦖 🦕', '🐘 🦁 🐧 🐔', 'Que animal não existe mais?|Which animal does not exist anymore?|Welches Tier gibt es nicht mehr?', 'Estes dinossauros viveram há milhões de anos.|These dinosaurs lived millions of years ago.|Diese Dinosaurier lebten vor Millionen Jahren.'],
  ['biggest', '🐋', '🐘 🦒 🐴 🐊', 'Qual é o maior animal do mundo?|Which is the biggest animal in the world?|Welches ist das größte Tier der Welt?', 'A baleia azul é maior que qualquer dinossauro!|The blue whale is bigger than any dinosaur!|Der Blauwal ist größer als jeder Dinosaurier!'],
  ['fastest', '🚀', '✈️ 🚗 🐎 🚲', 'O que é mais rápido?|What is the fastest?|Was ist am schnellsten?', 'O foguete é muito mais rápido que o avião.|A rocket is much faster than a plane.|Eine Rakete ist viel schneller als ein Flugzeug.'],

  ['jump', '🐸 🦘 🐰', '🐌 🐢 🐘 🐍', 'Quem dá pulos bem grandes?|Who makes really big jumps?|Wer macht richtig große Sprünge?', 'Pernas de trás fortes servem para pular.|Strong back legs are made for jumping.|Starke Hinterbeine sind zum Springen da.'],
  ['winter', '🐻 🦔', '🐶 🐔 🐟 🐴', 'Quem dorme quase todo o inverno?|Who sleeps through most of the winter?|Wer schläft fast den ganzen Winter?', 'Ele come muito no outono e dorme no frio.|It eats a lot in autumn and sleeps in the cold.|Es frisst im Herbst viel und schläft in der Kälte.'],
  ['pouch', '🦘 🐨', '🐘 🐴 🐔 🐻', 'Quem leva o filhote em uma bolsa?|Who carries its baby in a pouch?|Wer trägt sein Baby im Beutel?', 'O bebê canguru cresce na bolsa da mãe.|A baby kangaroo grows in its mother\'s pouch.|Das Känguru-Baby wächst im Beutel der Mutter.'],

  ['polar', '🐧 🐻‍❄️ 🦭', '🐪 🦁 🐵 🐘', 'Quem mora no gelo?|Who lives on the ice?|Wer lebt auf dem Eis?', 'Uma camada de gordura protege do frio.|A thick layer of fat keeps it warm.|Eine dicke Fettschicht hält es warm.'],
  ['desert', '🐪 🦂 🌵', '🐧 🐳 🐸 🦆', 'Quem vive no deserto?|Who lives in the desert?|Wer lebt in der Wüste?', 'No deserto quase não chove. Quem vive lá precisa de pouca água.|It hardly ever rains in the desert. Life there needs little water.|In der Wüste regnet es fast nie. Wer dort lebt, braucht wenig Wasser.'],
  ['treetop', '🦥 🦜 🐨', '🐪 🐧 🐳 🐷', 'Quem vive em cima das árvores?|Who lives up in the trees?|Wer lebt oben in den Bäumen?', 'Lá em cima tem folhas, frutas e segurança.|Up there it finds leaves, fruit and safety.|Dort oben gibt es Blätter, Früchte und Schutz.'],

  ['noengine', '🚲 🛴 🛶', '🚗 🚌 🏍️ 🚒', 'O que anda sem motor?|What moves without an engine?|Was fährt ohne Motor?', 'Aqui o motor é você!|Here, the engine is you!|Hier bist du der Motor!'],
  ['wind', '⛵ 🪁', '🚂 🚗 🚲 🚌', 'O que o vento empurra?|What does the wind push along?|Was schiebt der Wind an?', 'O vento é ar em movimento e tem força.|Wind is moving air, and it has power.|Wind ist Luft in Bewegung, und er hat Kraft.'],
  ['star', '☀️', '🌍 🌙 🪐', 'Qual destes é uma estrela?|Which one of these is a star?|Was davon ist ein Stern?', 'O Sol é a estrela mais perto da gente!|The Sun is the star closest to us!|Die Sonne ist der Stern, der uns am nächsten ist!'],

  ['heart', '🫀', '🧠 🦷 🦴 🫁', 'O que leva o sangue pelo corpo?|What pumps blood around your body?|Was pumpt das Blut durch den Körper?', 'O coração bate dia e noite.|Your heart beats day and night.|Das Herz schlägt Tag und Nacht.'],
  ['think', '🧠', '🫀 🦷 🦴 👃', 'Com o que a gente pensa?|What do we think with?|Womit denken wir?', 'O cérebro fica dentro da cabeça.|Your brain is inside your head.|Das Gehirn sitzt im Kopf.'],
  ['breathe', '🫁', '🦴 🦷 🧠 👂', 'Para onde vai o ar quando você respira?|Where does the air go when you breathe in?|Wohin geht die Luft, wenn du einatmest?', 'O ar vai para os pulmões. Eles enchem como dois balões.|Air fills your lungs like two balloons.|Die Luft füllt die Lungen wie zwei Ballons.'],

  ['tiny', '🔬', '🔭 🔨 🥄 📺', 'O que mostra coisas bem pequenininhas?|What shows us very tiny things?|Womit sieht man winzig kleine Dinge?', 'O microscópio deixa tudo muito maior.|A microscope makes tiny things look big.|Das Mikroskop macht Winziges ganz groß.'],
  ['far', '🔭', '🔬 🥄 🔨 👓', 'O que mostra as estrelas de perto?|What shows us the stars up close?|Womit sieht man Sterne ganz nah?', 'O telescópio mostra o que está muito longe.|A telescope shows things that are far away.|Das Teleskop zeigt, was weit weg ist.'],
  ['fever', '🌡️', '⏰ ⚖️ 📏 🔦', 'O que mede o calor?|What measures how hot it is?|Was misst, wie warm es ist?', 'O termômetro mede a temperatura.|A thermometer measures temperature.|Das Thermometer misst die Temperatur.'],

  ['mammal', '🐳 🦇 🐬 🐘', '🐔 🐍 🐟 🐸', 'Quem mama quando é bebê?|Who drinks its mother\'s milk as a baby?|Wer trinkt als Baby Milch bei der Mama?', 'Baleias e morcegos também são mamíferos!|Whales and bats are mammals, too!|Auch Wale und Fledermäuse sind Säugetiere!'],
  ['sunfood', '🌻 🌳 🌿', '🍄 🐶 🐟 🐛', 'Quem faz comida com a luz do Sol?|Who makes food out of sunlight?|Wer macht aus Sonnenlicht Nahrung?', 'As folhas verdes usam a luz. O cogumelo não é planta!|Green leaves use light. A mushroom is not a plant!|Grüne Blätter nutzen das Licht. Der Pilz ist keine Pflanze!'],
  ['paper', '📦 📰 📖', '🍌 🔑 🥄 🧦', 'O que é feito de papel?|What is made of paper?|Was ist aus Papier?', 'O papel vem da madeira das árvores.|Paper comes from the wood of trees.|Papier kommt vom Holz der Bäume.'],

  ['web', '🕷️', '🐜 🐝 🐛 🦋', 'Quem faz uma teia?|Who spins a web?|Wer baut ein Netz?', 'A aranha faz a teia com um fio bem fininho.|A spider makes its web from very thin thread.|Die Spinne baut ihr Netz aus einem ganz dünnen Faden.'],
  ['stripes', '🦓 🐯', '🐘 🐷 🐻 🐸', 'Quem tem listras?|Who has stripes?|Wer hat Streifen?', 'As listras ajudam o animal a se esconder.|Stripes help the animal hide.|Die Streifen helfen dem Tier beim Verstecken.'],
  ['neck', '🦒', '🐘 🐴 🐷 🐢', 'Quem tem o pescoço mais comprido?|Who has the longest neck?|Wer hat den längsten Hals?', 'A girafa alcança as folhas lá no alto.|A giraffe can reach the leaves high up.|Die Giraffe kommt an die Blätter ganz oben.'],

  ['wool', '🐑', '🐷 🐔 🐟 🐘', 'De onde vem a lã?|Where does wool come from?|Woher kommt die Wolle?', 'A lã é o pelo da ovelha.|Wool is the hair of sheep.|Wolle ist das Fell vom Schaf.'],
  ['wood', '🪵 🚪 🪑', '🔑 🧦 🧊 🥛', 'O que é feito de madeira?|What is made of wood?|Was ist aus Holz?', 'A madeira vem do tronco das árvores.|Wood comes from the trunks of trees.|Holz kommt vom Stamm der Bäume.'],
  ['dairy', '🧀 🧈', '🍎 🍞 🥕 🥚', 'O que é feito de leite?|What is made from milk?|Was wird aus Milch gemacht?', 'Do leite a gente faz queijo e manteiga.|We make cheese and butter from milk.|Aus Milch machen wir Käse und Butter.'],

  ['thunder', '⚡', '🌈 ❄️ 🌙 ⭐', 'O que vem junto com o trovão?|What comes together with thunder?|Was kommt zusammen mit dem Donner?', 'Primeiro a gente vê o raio. O som chega depois.|First we see the lightning. The sound comes later.|Zuerst sehen wir den Blitz. Der Ton kommt danach.'],
  ['salty', '🌊', '🚰 🛁 🧊', 'Onde a água é salgada?|Where is the water salty?|Wo ist das Wasser salzig?', 'A água do mar tem muito sal.|Sea water has a lot of salt in it.|Im Meerwasser ist viel Salz.'],
  ['lava', '🌋', '🌳 🏠 🌈 ⛄', 'De onde sai a lava?|Where does lava come out?|Wo kommt Lava heraus?', 'A lava é pedra derretida que vem do fundo da Terra.|Lava is melted rock from deep inside the Earth.|Lava ist geschmolzenes Gestein aus dem Inneren der Erde.'],

  ['battery', '🔋', '🧦 🥄 📏 🧸', 'O que guarda energia?|What stores energy?|Was speichert Energie?', 'A pilha guarda energia para a lanterna e os brinquedos.|A battery stores energy for flashlights and toys.|Eine Batterie speichert Energie für Lampen und Spielzeug.'],
  ['clock', '⏰ ⌚', '📏 🌡️ ⚖️ 🔦', 'O que mostra as horas?|What tells the time?|Was zeigt die Uhrzeit?', 'O relógio conta os minutos e as horas.|A clock counts the minutes and the hours.|Die Uhr zählt die Minuten und die Stunden.'],
  ['ruler', '📏', '⏰ 🌡️ 🔔 🔦', 'O que mede o tamanho das coisas?|What measures how long things are?|Womit misst man, wie lang etwas ist?', 'A régua mostra o tamanho em centímetros.|A ruler shows the length in centimeters.|Das Lineal zeigt die Länge in Zentimetern.'],

  ['compost', '🍌 🍂 🍎', '🔑 🧸 💡 🥄', 'O que vira comida para a terra?|What can turn into food for the soil?|Was wird zu Nahrung für die Erde?', 'Restos de frutas e folhas viram adubo.|Fruit scraps and leaves turn into compost.|Aus Obstresten und Blättern wird Kompost.'],
  ['feathers', '🐔 🦆 🦜 🦉', '🦇 🐝 🐱 🐟', 'Quem tem penas?|Who has feathers?|Wer hat Federn?', 'Só as aves têm penas. O morcego tem pelos!|Only birds have feathers. A bat has fur!|Nur Vögel haben Federn. Die Fledermaus hat Fell!'],
  ['rings', '🪐', '🌍 ☀️ 🌙 ⭐', 'Que planeta tem anéis bem grandes?|Which planet has very big rings?|Welcher Planet hat ganz große Ringe?', 'Os anéis de Saturno são feitos de gelo e pedra.|The rings of Saturn are made of ice and rock.|Die Ringe des Saturn sind aus Eis und Gestein.'],
].map(([id, right, wrong, q, why]) => ({ id, right: right.split(' '), wrong: wrong.split(' '), q: q.split('|'), why: why.split('|') }));

// What the host says besides the questions: rules once, and the questions that the show draws itself
PP.SHOW_SAY = {
  pt: { sh_win: 'Nosso amigo está a salvo!', sh_go: 'Bem-vindo ao Show do Resgate! Responda certo para salvar o nosso amigo. Se errar, ele entra em apuros!', sh_life: 'Precisa de ajuda? A lupa tira uma resposta errada. A boia protege o nosso amigo de um erro!', sh_oops: 'Opa! Foi por pouco. O Leo salvou o nosso amigo. Vamos tentar de novo!', sh_trip: 'Bem-vindo à expedição! Aqui as perguntas são misturadas. Pense bem, o nosso amigo conta com você!',
    shq_shadow: 'De quem é esta sombra?', shq_zoom: 'O que é isto, bem de perto?', shq_sum: 'Quantos são ao todo?', shq_less: 'Quantos sobram?', shq_letter: 'O que começa com esta letra?', shq_next: 'O que vem depois?', shq_more: 'Onde tem mais?' },
  en: { sh_win: 'Our friend is safe!', sh_go: 'Welcome to the Rescue Show! Give the right answer to save our friend. A wrong answer means trouble!', sh_life: 'Need help? The magnifying glass takes away a wrong answer. The lifebuoy protects our friend from one mistake!', sh_oops: 'Oops! That was close. Leo saved our friend. Let us try again!', sh_trip: 'Welcome to the expedition! Here all kinds of questions are mixed. Think well, our friend is counting on you!',
    shq_shadow: 'Whose shadow is this?', shq_zoom: 'What is this, very close up?', shq_sum: 'How many are there altogether?', shq_less: 'How many are left?', shq_letter: 'What starts with this letter?', shq_next: 'What comes next?', shq_more: 'Where are there more?' },
  de: { sh_win: 'Unser Freund ist in Sicherheit!', sh_go: 'Willkommen bei der Rettungs-Show! Antworte richtig und rette unseren Freund. Bei einem Fehler wird es brenzlig!', sh_life: 'Brauchst du Hilfe? Die Lupe nimmt eine falsche Antwort weg. Der Rettungsring schützt unseren Freund vor einem Fehler!', sh_oops: 'Hoppla! Das war knapp. Leo hat unseren Freund gerettet. Wir versuchen es noch einmal!', sh_trip: 'Willkommen zur Expedition! Hier sind alle Fragen gemischt. Denk gut nach, unser Freund zählt auf dich!',
    shq_shadow: 'Wessen Schatten ist das?', shq_zoom: 'Was ist das, ganz nah?', shq_sum: 'Wie viele sind es zusammen?', shq_less: 'Wie viele bleiben übrig?', shq_letter: 'Was beginnt mit diesem Buchstaben?', shq_next: 'Was kommt als Nächstes?', shq_more: 'Wo sind mehr?' },
};
PP.LANGS.forEach((l, i) => {
  Object.assign(PP.SAY[l], PP.SHOW_SAY[l]);
  PP.FACTS.forEach((f) => { PP.SAY[l]['shq_' + f.id] = f.q[i]; PP.SAY[l]['shw_' + f.id] = f.why[i]; });
  for (const k of Object.keys(PP.SAY[l])) if (/^sh[qw]?_/.test(k)) PP.PART[k] = 'show';
});
