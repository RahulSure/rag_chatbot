/**
 * Who a person is, as the tradition reads it: the Lagna (how you meet the world),
 * the Moon sign (your mind and heart) and the lord of the running mahadasha (what
 * this period asks of you). Written warmly and without prediction: tendencies to
 * recognise and work with, never verdicts. Keys are sign and graha names.
 */

import type { Pair } from "./jyotish-text";

export interface LagnaNature {
  nature: Pair;
  strengths: Pair[];
  challenges: Pair[];
  work: Pair;
  love: Pair;
}

export interface MoonNature {
  mind: Pair;
  unsettles: Pair;
  steadies: Pair;
}

export const LAGNA_NATURE: Record<string, LagnaNature> = {
  Aries: {
    nature: ["Ruled by Mars, you meet life head-on. You are direct, energetic and happiest when you are starting something; people feel your drive the moment you walk in.", "मंगल के लग्न में जन्मे आप जीवन का सामना सीधे करते हैं। आप स्पष्टवादी, ऊर्जावान हैं और कुछ नया आरम्भ करते समय सबसे प्रसन्न रहते हैं; आपके आते ही लोग आपकी लगन महसूस करते हैं।"],
    strengths: [["Courage to go first", "सबसे पहले कदम बढ़ाने का साहस"], ["Quick decisions", "शीघ्र निर्णय"], ["Honest and protective", "सच्चे और रक्षा करने वाले"]],
    challenges: [["Impatience and a quick temper", "अधीरता और जल्दी क्रोध"], ["Starting more than you finish", "जितना आरम्भ करते हैं, उतना पूरा न कर पाना"], ["Acting before listening", "सुनने से पहले कर बैठना"]],
    work: ["Leading, defending, building from scratch: entrepreneurship, sport, the forces, surgery, engineering.", "नेतृत्व, रक्षा, शून्य से निर्माण: उद्यम, खेल, सेना-पुलिस, शल्य-चिकित्सा, अभियांत्रिकी।"],
    love: ["Passionate and loyal; you need a partner who is your equal and does not mind your directness.", "उत्कट और निष्ठावान; आपको बराबरी का साथी चाहिए जो आपकी स्पष्टवादिता का बुरा न माने।"],
  },
  Taurus: {
    nature: ["Ruled by Venus, you are steady, patient and grounded. You build slowly and well, love beauty and comfort, and people trust you because you do not change with every wind.", "शुक्र के लग्न में जन्मे आप स्थिर, धैर्यवान और धरातल से जुड़े हैं। आप धीरे पर मज़बूत बनाते हैं, सौंदर्य और सुख से प्रेम करते हैं, और लोग आप पर भरोसा करते हैं क्योंकि आप हर हवा के साथ नहीं बदलते।"],
    strengths: [["Patience and endurance", "धैर्य और सहनशक्ति"], ["A good sense of money and value", "धन और मूल्य की अच्छी समझ"], ["Loyal and calming", "निष्ठावान और शांति देने वाले"]],
    challenges: [["Stubbornness", "हठ"], ["Resisting change too long", "बदलाव का बहुत देर तक विरोध"], ["Comfort turning into indulgence", "सुख का भोग में बदल जाना"]],
    work: ["Finance, banking, food, art and design, music, property, anything that grows value over time.", "वित्त, बैंकिंग, भोजन, कला और डिज़ाइन, संगीत, संपत्ति; हर वह काम जो समय के साथ मूल्य बढ़ाए।"],
    love: ["Devoted and sensual; you show love by providing and staying. You need security before you open up.", "समर्पित और स्नेहिल; आप साथ निभाकर और व्यवस्था करके प्रेम जताते हैं। खुलने से पहले आपको सुरक्षा चाहिए।"],
  },
  Gemini: {
    nature: ["Ruled by Mercury, you are curious, quick and full of words. You see many sides of a thing, learn fast and keep a room lively.", "बुध के लग्न में जन्मे आप जिज्ञासु, फुर्तीले और बातों से भरे हैं। आप किसी बात के कई पहलू देखते हैं, जल्दी सीखते हैं और माहौल को जीवंत रखते हैं।"],
    strengths: [["Communication and wit", "संवाद और हाज़िरजवाबी"], ["Learning anything quickly", "कुछ भी जल्दी सीख लेना"], ["Adaptable and youthful", "लचीले और युवा मन"]],
    challenges: [["A restless, scattered mind", "बेचैन, बिखरा मन"], ["Overthinking instead of deciding", "निर्णय के बजाय अधिक सोचना"], ["Losing interest halfway", "बीच में रुचि खो देना"]],
    work: ["Writing, teaching, media, sales, trade, technology, anything that runs on ideas and connections.", "लेखन, अध्यापन, मीडिया, बिक्री, व्यापार, तकनीक; हर वह काम जो विचारों और संपर्कों पर चलता है।"],
    love: ["You need a partner who is also a friend you can talk to for hours; boredom hurts you more than conflict.", "आपको ऐसा साथी चाहिए जो मित्र भी हो और जिससे घंटों बात हो सके; झगड़े से अधिक ऊब आपको चोट पहुँचाती है।"],
  },
  Cancer: {
    nature: ["Ruled by the Moon, you feel deeply and care for others before yourself. Home, family and belonging matter more to you than you often say.", "चंद्रमा के लग्न में जन्मे आप गहराई से महसूस करते हैं और अपने से पहले दूसरों की चिंता करते हैं। घर, परिवार और अपनापन आपके लिए जितना कहते हैं, उससे कहीं अधिक मायने रखते हैं।"],
    strengths: [["Nurturing and protective", "पोषण और रक्षा करने वाले"], ["Strong intuition", "तीव्र अंतर्ज्ञान"], ["A long memory for kindness", "उपकार को लंबे समय तक याद रखना"]],
    challenges: [["Moods that rise and fall", "उतार-चढ़ाव वाले मनोभाव"], ["Taking things to heart", "बातों को दिल पर ले लेना"], ["Holding on to the past", "अतीत को पकड़े रहना"]],
    work: ["Caring work: medicine and nursing, teaching, hospitality, food, property, public service.", "सेवा के काम: चिकित्सा और नर्सिंग, अध्यापन, आतिथ्य, भोजन, संपत्ति, जन-सेवा।"],
    love: ["Tender and devoted; you need to feel safe and needed. Say what you feel instead of waiting to be understood.", "कोमल और समर्पित; आपको सुरक्षित और आवश्यक महसूस होना चाहिए। समझे जाने की प्रतीक्षा के बजाय जो महसूस करें, कह दें।"],
  },
  Leo: {
    nature: ["Ruled by the Sun, you carry natural dignity and warmth. You like to lead, to be generous, and to be seen for what you give.", "सूर्य के लग्न में जन्मे आपमें स्वाभाविक गरिमा और गर्मजोशी है। आप नेतृत्व करना, उदार होना और अपने योगदान के लिए पहचाने जाना पसंद करते हैं।"],
    strengths: [["Confidence and presence", "आत्मविश्वास और प्रभावशाली उपस्थिति"], ["Generosity", "उदारता"], ["Loyal leadership", "निष्ठावान नेतृत्व"]],
    challenges: [["Pride, and hurt when not respected", "अभिमान, और सम्मान न मिलने पर आहत होना"], ["Needing to be in charge", "हर जगह नियंत्रण की चाह"], ["Taking criticism personally", "आलोचना को व्यक्तिगत ले लेना"]],
    work: ["Leadership and authority: government, administration, management, politics, performing arts.", "नेतृत्व और अधिकार: सरकार, प्रशासन, प्रबंधन, राजनीति, मंच-कलाएँ।"],
    love: ["Warm, proud and generous; you love grandly and need admiration and loyalty in return.", "गर्मजोशी भरे, स्वाभिमानी और उदार; आप खुलकर प्रेम करते हैं और बदले में सराहना और निष्ठा चाहते हैं।"],
  },
  Virgo: {
    nature: ["Ruled by Mercury, you notice what others miss. You are practical, careful and happiest when something is done properly and useful to someone.", "बुध के लग्न में जन्मे आप वह देख लेते हैं जो दूसरे छोड़ देते हैं। आप व्यावहारिक, सावधान हैं और तब सबसे प्रसन्न होते हैं जब कोई काम ठीक से हो और किसी के काम आए।"],
    strengths: [["Precision and analysis", "सटीकता और विश्लेषण"], ["Service without show", "बिना दिखावे की सेवा"], ["Health-conscious and orderly", "स्वास्थ्य के प्रति सजग और व्यवस्थित"]],
    challenges: [["Worry and over-criticism, of yourself most of all", "चिंता और अधिक आलोचना, सबसे अधिक अपनी"], ["Perfectionism that delays", "पूर्णता की चाह जो देर कराती है"], ["Nervous tension", "तनाव और घबराहट"]],
    work: ["Medicine and healing, accounts and audit, analysis, editing, research, technology, nutrition.", "चिकित्सा और उपचार, लेखा और अंकेक्षण, विश्लेषण, संपादन, शोध, तकनीक, पोषण।"],
    love: ["You show love through care and small practical acts. Let yourself be cared for too.", "आप देखभाल और छोटे-छोटे व्यावहारिक कामों से प्रेम जताते हैं। स्वयं की देखभाल होने भी दें।"],
  },
  Libra: {
    nature: ["Ruled by Venus, you seek balance, fairness and beauty. You are gracious and diplomatic, and people come to you to settle things.", "शुक्र के लग्न में जन्मे आप संतुलन, न्याय और सौंदर्य चाहते हैं। आप शालीन और कूटनीतिक हैं, और लोग मामले सुलझाने के लिए आपके पास आते हैं।"],
    strengths: [["Fairness and tact", "न्यायप्रियता और व्यवहार-कुशलता"], ["A refined taste", "परिष्कृत रुचि"], ["Building partnerships", "साझेदारी बनाना"]],
    challenges: [["Indecision", "अनिर्णय"], ["Avoiding conflict until it grows", "टकराव से बचते रहना, जब तक वह बढ़ न जाए"], ["Pleasing others at your own cost", "अपनी कीमत पर दूसरों को प्रसन्न करना"]],
    work: ["Law and mediation, design, fashion and the arts, diplomacy, counselling, business partnerships.", "कानून और मध्यस्थता, डिज़ाइन, फैशन और कलाएँ, कूटनीति, परामर्श, व्यापारिक साझेदारी।"],
    love: ["Partnership is central to your life; you need harmony, courtesy and a partner who meets you halfway.", "साझेदारी आपके जीवन का केंद्र है; आपको सामंजस्य, शिष्टता और आधे रास्ते तक आने वाला साथी चाहिए।"],
  },
  Scorpio: {
    nature: ["Ruled by Mars, you are intense, private and hard to fool. You feel everything deeply, and once committed you hold on through anything.", "मंगल के लग्न में जन्मे आप गहन, निजी और कठिनाई से धोखा खाने वाले हैं। आप सब कुछ गहराई से महसूस करते हैं, और एक बार प्रतिबद्ध हो जाएँ तो किसी भी परिस्थिति में डटे रहते हैं।"],
    strengths: [["Depth and willpower", "गहराई और दृढ़ इच्छाशक्ति"], ["Seeing through people", "लोगों को भीतर तक पहचानना"], ["Rising again after a fall", "गिरकर फिर उठना"]],
    challenges: [["Suspicion and secrecy", "संदेह और गोपनीयता"], ["Holding grudges", "मन में बैर रखना"], ["All or nothing", "या तो सब कुछ या कुछ भी नहीं"]],
    work: ["Research and investigation, medicine and surgery, psychology, occult sciences, insurance and finance, crisis work.", "शोध और जाँच, चिकित्सा और शल्य, मनोविज्ञान, गूढ़ विद्याएँ, बीमा और वित्त, संकट के समय का काम।"],
    love: ["Deeply loyal and possessive; trust is everything. Speak about hurt before it hardens.", "गहरे निष्ठावान और अधिकार-भाव वाले; विश्वास ही सब कुछ है। चोट को कठोर होने से पहले कह दें।"],
  },
  Sagittarius: {
    nature: ["Ruled by Jupiter, you are open, optimistic and drawn to meaning. You love learning, travel and dharma, and you speak your truth plainly.", "बृहस्पति के लग्न में जन्मे आप खुले, आशावादी और अर्थ की खोज करने वाले हैं। आपको ज्ञान, यात्रा और धर्म से प्रेम है, और आप अपना सत्य साफ़ कहते हैं।"],
    strengths: [["Faith and optimism", "आस्था और आशावाद"], ["A teacher's mind", "शिक्षक जैसा मन"], ["Honesty and generosity", "सच्चाई और उदारता"]],
    challenges: [["Bluntness", "रूखी स्पष्टवादिता"], ["Restlessness and over-promising", "बेचैनी और अधिक वचन दे देना"], ["Preaching instead of listening", "सुनने के बजाय उपदेश देना"]],
    work: ["Teaching, law, religion and philosophy, publishing, travel, consulting, higher education.", "अध्यापन, कानून, धर्म और दर्शन, प्रकाशन, यात्रा, परामर्श, उच्च शिक्षा।"],
    love: ["You need freedom and a partner who shares your ideals; a shared path matters more than routine.", "आपको स्वतंत्रता और अपने आदर्शों को बाँटने वाला साथी चाहिए; दिनचर्या से अधिक साझा राह मायने रखती है।"],
  },
  Capricorn: {
    nature: ["Ruled by Saturn, you are serious, responsible and built for the long climb. Success often comes later for you, and it lasts.", "शनि के लग्न में जन्मे आप गंभीर, उत्तरदायी और लंबी चढ़ाई के लिए बने हैं। सफलता प्रायः देर से आती है, पर टिकती है।"],
    strengths: [["Discipline and duty", "अनुशासन और कर्तव्य-निष्ठा"], ["Practical ambition", "व्यावहारिक महत्वाकांक्षा"], ["Patience under pressure", "दबाव में धैर्य"]],
    challenges: [["Pessimism and worry", "निराशा और चिंता"], ["All work, little rest", "काम ही काम, विश्राम कम"], ["Hiding feelings behind duty", "कर्तव्य के पीछे भावनाएँ छिपाना"]],
    work: ["Administration and management, government, engineering, construction, mining and land, long-term business.", "प्रशासन और प्रबंधन, सरकार, अभियांत्रिकी, निर्माण, खनन और भूमि, दीर्घकालिक व्यापार।"],
    love: ["Reliable and committed; you show love by being there for years. Let warmth show, not just responsibility.", "विश्वसनीय और प्रतिबद्ध; आप वर्षों तक साथ निभाकर प्रेम जताते हैं। केवल उत्तरदायित्व नहीं, स्नेह भी दिखने दें।"],
  },
  Aquarius: {
    nature: ["Ruled by Saturn, you think independently and care about people in general, about fairness and the future. You are a friend to many and follow no crowd.", "शनि के लग्न में जन्मे आप स्वतंत्र सोचते हैं और समाज, न्याय और भविष्य की चिंता करते हैं। आप अनेकों के मित्र हैं और किसी भीड़ के पीछे नहीं चलते।"],
    strengths: [["Original ideas", "मौलिक विचार"], ["Humanitarian heart", "मानवतावादी हृदय"], ["Steady friendship", "स्थिर मित्रता"]],
    challenges: [["Detachment that reads as coldness", "ऐसी तटस्थता जो रूखापन लगे"], ["Stubborn opinions", "विचारों में हठ"], ["Feeling apart from others", "दूसरों से अलग-थलग महसूस करना"]],
    work: ["Science and technology, research, social work, networks and communities, reform, astrology.", "विज्ञान और तकनीक, शोध, समाज-सेवा, नेटवर्क और समुदाय, सुधार-कार्य, ज्योतिष।"],
    love: ["You need a partner who is also a friend and gives you room to be yourself.", "आपको ऐसा साथी चाहिए जो मित्र भी हो और आपको स्वयं होने की जगह दे।"],
  },
  Pisces: {
    nature: ["Ruled by Jupiter, you are gentle, imaginative and deeply spiritual. You sense what others feel and are drawn to art, devotion and service.", "बृहस्पति के लग्न में जन्मे आप कोमल, कल्पनाशील और गहरे आध्यात्मिक हैं। आप दूसरों की भावनाएँ भाँप लेते हैं और कला, भक्ति और सेवा की ओर खिंचते हैं।"],
    strengths: [["Compassion", "करुणा"], ["Imagination and intuition", "कल्पना और अंतर्ज्ञान"], ["A natural pull to the divine", "ईश्वर की ओर स्वाभाविक झुकाव"]],
    challenges: [["Escaping when life is hard", "कठिन समय में पलायन"], ["Weak boundaries", "सीमाएँ तय न कर पाना"], ["Absorbing others' moods", "दूसरों के मनोभाव सोख लेना"]],
    work: ["Healing and medicine, spiritual work, music and the arts, charity, counselling, work near water.", "उपचार और चिकित्सा, आध्यात्मिक कार्य, संगीत और कलाएँ, दान-सेवा, परामर्श, जल से जुड़े कार्य।"],
    love: ["Romantic and selfless; choose someone who protects your softness rather than uses it.", "रोमानी और निःस्वार्थ; ऐसा साथी चुनें जो आपकी कोमलता की रक्षा करे, उसका लाभ न उठाए।"],
  },
};

export const MOON_NATURE: Record<string, MoonNature> = {
  Aries: {
    mind: ["Your mind is quick, eager and impatient. Feelings flare fast and pass fast.", "आपका मन तेज़, उत्सुक और अधीर है। भावनाएँ जल्दी भड़कती हैं और जल्दी शांत भी होती हैं।"],
    unsettles: ["Waiting, being held back, and feeling powerless.", "प्रतीक्षा, रोका जाना और असहाय महसूस करना।"],
    steadies: ["Physical activity, a clear goal, and a pause before you react.", "शारीरिक श्रम, स्पष्ट लक्ष्य, और प्रतिक्रिया से पहले एक ठहराव।"],
  },
  Taurus: {
    mind: ["The Moon is exalted here: your mind is calm, steady and content with simple pleasures.", "यहाँ चंद्रमा उच्च का है: आपका मन शांत, स्थिर और सरल सुखों में संतुष्ट रहता है।"],
    unsettles: ["Sudden change, money insecurity, and being rushed.", "अचानक बदलाव, धन की असुरक्षा, और जल्दबाज़ी कराया जाना।"],
    steadies: ["Routine, good food, music, nature, and time to adjust.", "दिनचर्या, अच्छा भोजन, संगीत, प्रकृति, और ढलने का समय।"],
  },
  Gemini: {
    mind: ["Your mind is lively and curious, always connecting ideas, sometimes too busy to rest.", "आपका मन जीवंत और जिज्ञासु है, सदा विचारों को जोड़ता है, कभी-कभी इतना व्यस्त कि विश्राम न कर पाए।"],
    unsettles: ["Boredom, silence that feels like distance, and too many open questions.", "ऊब, दूरी जैसी लगने वाली चुप्पी, और बहुत से अनुत्तरित प्रश्न।"],
    steadies: ["Talking it through, writing it down, and pranayama to quiet the chatter.", "बात करके सुलझाना, लिख लेना, और मन की बकबक शांत करने के लिए प्राणायाम।"],
  },
  Cancer: {
    mind: ["The Moon is at home here: your emotions are rich, tender and protective, and your mood follows the people you love.", "यहाँ चंद्रमा अपनी राशि में है: आपकी भावनाएँ समृद्ध, कोमल और रक्षात्मक हैं, और आपका मन प्रियजनों के साथ बदलता है।"],
    unsettles: ["Rejection, conflict at home, and feeling unneeded.", "अस्वीकार, घर में कलह, और अनावश्यक महसूस करना।"],
    steadies: ["Family time, water, caring for someone, and Monday prayers to the Mother.", "परिवार के साथ समय, जल, किसी की देखभाल, और सोमवार को माता की प्रार्थना।"],
  },
  Leo: {
    mind: ["Your heart is warm, proud and generous. You feel best when appreciated and worst when ignored.", "आपका हृदय गर्मजोशी भरा, स्वाभिमानी और उदार है। सराहना मिले तो सबसे अच्छा, उपेक्षा हो तो सबसे बुरा महसूस करते हैं।"],
    unsettles: ["Disrespect, being overlooked, and losing face.", "अनादर, अनदेखा किया जाना, और प्रतिष्ठा खोना।"],
    steadies: ["Creative expression, sunlight and Surya arghya, and giving without keeping score.", "रचनात्मक अभिव्यक्ति, सूर्य का प्रकाश और अर्घ्य, और बिना हिसाब रखे देना।"],
  },
  Virgo: {
    mind: ["Your mind is analytical and careful; you calm down by fixing things, and worry when you cannot.", "आपका मन विश्लेषणात्मक और सावधान है; चीज़ें ठीक करके शांत होते हैं, और न कर पाएँ तो चिंता करते हैं।"],
    unsettles: ["Disorder, uncertainty, and your own inner critic.", "अव्यवस्था, अनिश्चितता, और आपका अपना भीतरी आलोचक।"],
    steadies: ["Lists and routine, useful service, and reminding yourself that good enough is enough.", "सूचियाँ और दिनचर्या, उपयोगी सेवा, और स्वयं को याद दिलाना कि पर्याप्त अच्छा, पर्याप्त है।"],
  },
  Libra: {
    mind: ["Your mind seeks harmony and company; you think best with someone to talk to.", "आपका मन सामंजस्य और साथ चाहता है; किसी से बात करते हुए आप सबसे अच्छा सोचते हैं।"],
    unsettles: ["Quarrels, injustice, and having to choose alone.", "झगड़े, अन्याय, और अकेले चुनना पड़ना।"],
    steadies: ["Beauty around you, music, a trusted partner, and deciding with a deadline.", "आसपास सौंदर्य, संगीत, भरोसेमंद साथी, और समय-सीमा रखकर निर्णय लेना।"],
  },
  Scorpio: {
    mind: ["The Moon is debilitated here: your feelings run very deep and are kept private. You feel more than you show.", "यहाँ चंद्रमा नीच का है: आपकी भावनाएँ बहुत गहरी हैं और भीतर रखी जाती हैं। आप जितना दिखाते हैं, उससे अधिक महसूस करते हैं।"],
    unsettles: ["Betrayal, secrets kept from you, and losing control.", "विश्वासघात, आपसे छिपाई गई बातें, और नियंत्रण खोना।"],
    steadies: ["One person you trust fully, meditation and mantra, and letting old hurts go.", "एक व्यक्ति जिस पर पूरा भरोसा हो, ध्यान और मंत्र, और पुराने घाव छोड़ देना।"],
  },
  Sagittarius: {
    mind: ["Your mind is hopeful and free; you need something to believe in and room to roam.", "आपका मन आशावान और स्वतंत्र है; आपको विश्वास करने के लिए कुछ और घूमने की जगह चाहिए।"],
    unsettles: ["Feeling confined, hypocrisy, and a life without meaning.", "बंधा हुआ महसूस करना, पाखंड, और अर्थहीन जीवन।"],
    steadies: ["Study of scripture, travel and pilgrimage, open sky, and a guru's guidance.", "शास्त्र-अध्ययन, यात्रा और तीर्थ, खुला आकाश, और गुरु का मार्गदर्शन।"],
  },
  Capricorn: {
    mind: ["Your mind is sober and controlled; you carry feelings quietly and handle them through work.", "आपका मन गंभीर और संयत है; आप भावनाएँ चुपचाप उठाते हैं और काम के सहारे सँभालते हैं।"],
    unsettles: ["Failure, loss of status, and depending on others.", "असफलता, प्रतिष्ठा की हानि, और दूसरों पर निर्भर होना।"],
    steadies: ["Structure and progress you can see, quiet time alone, and Saturday seva.", "दिखने वाली व्यवस्था और प्रगति, एकांत का शांत समय, और शनिवार को सेवा।"],
  },
  Aquarius: {
    mind: ["Your mind is detached and inventive; you process feelings by thinking about them.", "आपका मन तटस्थ और आविष्कारशील है; आप भावनाओं को उनके बारे में सोचकर सुलझाते हैं।"],
    unsettles: ["Being forced to conform, emotional pressure, and unfairness to others.", "ढर्रे में ढलने को मजबूर किया जाना, भावनात्मक दबाव, और दूसरों के साथ अन्याय।"],
    steadies: ["Friends, a cause larger than yourself, and time alone to reset.", "मित्र, स्वयं से बड़ा कोई उद्देश्य, और फिर से संतुलित होने के लिए एकांत।"],
  },
  Pisces: {
    mind: ["Your heart is soft, dreamy and devotional; you absorb the moods around you like water.", "आपका हृदय कोमल, स्वप्निल और भक्ति-भाव वाला है; आप आसपास के मनोभाव पानी की तरह सोख लेते हैं।"],
    unsettles: ["Harsh words, crowds and noise, and feeling unable to help.", "कठोर शब्द, भीड़ और शोर, और सहायता न कर पाने का भाव।"],
    steadies: ["Prayer and japa, music, time near water, and gentle boundaries.", "प्रार्थना और जप, संगीत, जल के पास समय, और कोमल पर स्पष्ट सीमाएँ।"],
  },
};

/** What each mahadasha lord's period asks of a person. */
export const DASHA_THEME: Record<string, Pair> = {
  Sun: ["A period of self, authority and recognition. Step forward, take responsibility, and keep your ego and your father's line in good health.", "स्वयं, अधिकार और पहचान का काल। आगे बढ़ें, उत्तरदायित्व लें, और अहंकार तथा पिता-पक्ष के संबंधों का ध्यान रखें।"],
  Moon: ["A period of feeling, family and the public. Care for your mind and your mother; emotions will guide you, so keep them steady.", "भावना, परिवार और जन-संपर्क का काल। अपने मन और माता का ध्यान रखें; भावनाएँ राह दिखाएँगी, उन्हें स्थिर रखें।"],
  Mars: ["A period of energy, effort and courage. Good for action, property and sport; watch anger, haste and injuries.", "ऊर्जा, परिश्रम और साहस का काल। कर्म, संपत्ति और खेल के लिए अच्छा; क्रोध, जल्दबाज़ी और चोट से बचें।"],
  Mercury: ["A period of learning, trade and communication. Study, write and connect; keep your word and your accounts clear.", "ज्ञान, व्यापार और संवाद का काल। पढ़ें, लिखें और संपर्क बढ़ाएँ; अपने वचन और हिसाब साफ़ रखें।"],
  Jupiter: ["A period of growth, wisdom and blessings: teachers, children, dharma and expansion. Use it to learn and to give.", "विकास, ज्ञान और आशीर्वाद का काल: गुरु, संतान, धर्म और विस्तार। इसे सीखने और देने में लगाएँ।"],
  Venus: ["A period of comfort, relationships, art and wealth. Enjoy beauty and love; keep indulgence in measure.", "सुख, संबंध, कला और धन का काल। सौंदर्य और प्रेम का आनंद लें; भोग को सीमा में रखें।"],
  Saturn: ["A period of discipline, hard work and slow, lasting results. Patience, honesty and service to others bring Saturn's reward.", "अनुशासन, कठोर परिश्रम और धीमे पर स्थायी फल का काल। धैर्य, ईमानदारी और सेवा से शनि का फल मिलता है।"],
  Rahu: ["A period of ambition, the unusual and sudden change. Big worldly gains are possible; stay grounded and avoid shortcuts and confusion.", "महत्वाकांक्षा, असामान्य अनुभवों और अचानक बदलाव का काल। बड़े सांसारिक लाभ संभव हैं; धरातल पर रहें और शॉर्टकट व भ्रम से बचें।"],
  Ketu: ["A period of detachment, insight and inner work. Worldly things may feel less important; it is a rich time for sadhana and letting go.", "वैराग्य, अंतर्दृष्टि और भीतरी साधना का काल। सांसारिक बातें कम महत्वपूर्ण लग सकती हैं; साधना और छोड़ने के लिए यह समृद्ध समय है।"],
};
