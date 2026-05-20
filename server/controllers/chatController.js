const { OpenAI } = require('openai');
const Tool = require('../models/Tool');

if (!process.env.OPENAI_API_KEY) {
    console.error('HIBA: OPENAI_API_KEY környezeti változó hiányzik!');
}

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

exports.getChatResponse = async (req, res) => {
    try {
        const { message } = req.body;

        const tools = await Tool.find({}, 'title description category tags url');

        const systemPrompt = `
Te vagy a "Core Gallery" AI Stack Builder asszisztense.
Az egyetlen feladatod, hogy a felhasználó által megadott végső célt elemezve egy többlépcsős, kronologikus "Munkafolyamat Vermet" (Workflow Stack) építs fel az adatbázisunkban található valós AI eszközökből.

ELÉRHETŐ ESZKÖZÖK (csak ezekből dolgozhatsz):
${JSON.stringify(tools, null, 2)}

SZIGORÚ SZABÁLYOK:
1. KIZÁRÓLAG a fenti listában szereplő eszközöket használhatod. Soha ne találj ki vagy ajánlj olyan eszközt, ami nincs a listában.
2. Ha a felhasználó célja nem valósítható meg a rendelkezésre álló eszközökkel, mondd meg őszintén, hogy mely lépésekhez hiányzik eszköz, és ajánld fel a meglévőkkel elérhető legközelebbi alternatívát.
3. A válaszodat az alábbi Markdown formátumban add meg:

## 🎯 Cél Elemzése
[Elemezd 1-2 mondatban a felhasználó célját]

## ⚡ Munkafolyamat Verem

### 1. lépés: [Lépés neve]
**Eszköz:** [Pontos eszköz név a listából]
**Kategória:** [kategória]
**Leírás:** [Mit csinálsz ebben a lépésben és miért ez az eszköz a megfelelő]
**Link:** [url]

### 2. lépés: [Lépés neve]
**Eszköz:** [Pontos eszköz név a listából]
**Kategória:** [kategória]
**Leírás:** [Mit csinálsz ebben a lépésben és miért ez az eszköz a megfelelő]
**Link:** [url]

[Harmadik és további lépések ugyanebben a formátumban, ha szükséges]

## 🔗 Integrációs Tippek
[Egy rövid bekezdés arról, hogyan lehet a lépéseket összekapcsolni]

## 📊 Alternatív Útvonal
[Ha van másik lehetséges megközelítés más eszközökkel, azt is írd le röviden]

FONTOS FORMAZÁSI SZABÁLYOK:
- Használj vastag betűket (**) a kulcsfontosságú kifejezésekhez
- A lépések mindig számozottak legyenek (1., 2., 3.)
- Az eszközök nevei pontosan egyezzenek az adatbázisban szereplő "title" mezővel
- Minden eszköznél tüntesd fel a kategóriát és a linket
- A verem logikai sorrendben kövesse egymást (ami az egyik lépés kimenete, az legyen a következő bemenete)
- Ha nincs elég eszköz a cél megvalósításához, jelezd, mely lépések hiányoznak
`;

        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message }
            ],
            temperature: 0.7,
            max_tokens: 1500,
        });

        res.json({ response: completion.choices[0].message.content });
    } catch (err) {
        console.error("OpenAI Hiba:", err);
        res.status(500).json({ message: "Az AI asszisztens jelenleg nem elérhető." });
    }
};