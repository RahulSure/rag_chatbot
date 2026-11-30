/**
 * The privacy policy and terms, in English and Hindi. Each says only what the site
 * actually does: keep them in step with the code when what is stored changes.
 */

export interface LegalSection {
  h: string;
  p: string[];
}

export interface LegalDoc {
  title: string;
  lead: string;
  updated: string;
  sections: LegalSection[];
}

const UPDATED_EN = "Last updated 29 November 2026";
const UPDATED_HI = "अंतिम अद्यतन 29 नवंबर 2026";

export const PRIVACY: Record<"en" | "hi", LegalDoc> = {
  en: {
    title: "Privacy policy",
    lead: "What Sadhak keeps about you, why, and how to have it removed. In short: we keep only what the site needs to work, we never sell it, and there are no ads.",
    updated: UPDATED_EN,
    sections: [
      {
        h: "If you use Sadhak without signing in",
        p: [
          "Questions you ask Sadhak are sent to our server to be answered. To remember the conversation, the last few turns are kept with a random session id for one hour. Questions are also logged without your name, so we can see which topics people ask about and improve the answers.",
          "Birth details you enter for the Kundli, matching, numerology or My Day are sent to our server to calculate the chart and are kept in your own browser. Without an account they are not saved on our server.",
        ],
      },
      {
        h: "If you sign in with Google",
        p: [
          "Google tells us your name, email address and profile picture. We never see your Google password.",
          "Your chats with Sadhak are saved to your account so you can reopen them, until you delete them from the chat history.",
          "Your birth details, place and japa counts are saved to your account so they follow you to other devices.",
        ],
      },
      {
        h: "The Ganga",
        p: [
          "You join with a pen name you choose, never your real name, and the languages and practices you pick. For matching we keep only values worked out from your birth details (such as your Moon sign's lord, gana and root number), not your date, time or place of birth.",
          "We keep the diyas and letters you write, the blessings you give, the people you block and the reports you make. When a letter is reported, a moderator reads it to decide what to do.",
        ],
      },
      {
        h: "Feedback and how the site is used",
        p: [
          "When you send feedback we keep what you wrote, the page you were on and, for feedback on an answer, the question and the answer. If you are signed in, it is kept with your name and email so we can reply.",
          "To learn whether the site helps people, your browser keeps a random visitor id, and we record which pages are opened and a few actions, such as making a Kundli or downloading a report. This record contains no IP address or name. If your browser sends Do Not Track, nothing is recorded.",
          "Our server holds IP addresses briefly in memory to stop abuse, such as too many questions in a short time.",
        ],
      },
      {
        h: "What stays in your browser",
        p: [
          "Your theme, language, birth details, conversation id and visitor id are kept in your browser's storage. Signing in sets one cookie that keeps you signed in. We use no advertising or third-party tracking cookies.",
          "Your Kundli PDF report is made inside your browser and saved to your device. It is not uploaded.",
        ],
      },
      {
        h: "Who else processes your data",
        p: [
          "Ola Krutrim runs the AI model: your question and the passages Sadhak found for it are sent to it to write the answer. Google handles sign-in. MongoDB Atlas hosts our database. We share data with no one else, and we never sell it.",
        ],
      },
      {
        h: "Your choices",
        p: [
          "You can delete any saved chat from the chat history, leave the Ganga (which removes your pen name, diyas, letters and blocks), sign out at any time, and clear what is in your browser through its settings.",
          "To see, correct or delete everything we hold about you, including your account and your Ganga diyas and letters, send a request through Send feedback (at the bottom of every page). Sign in first, so we know the request is yours. We will reply and act on it within 30 days.",
        ],
      },
      {
        h: "Age, and changes",
        p: [
          "Sadhak is meant for adults. The Ganga is only for people aged 18 or over.",
          "If what we keep changes, we will update this page and its date.",
        ],
      },
    ],
  },
  hi: {
    title: "गोपनीयता नीति",
    lead: "साधक आपके बारे में क्या रखता है, क्यों, और उसे कैसे हटवाएँ। संक्षेप में: हम केवल वही रखते हैं जो साइट चलाने के लिए ज़रूरी है, उसे कभी बेचते नहीं, और यहाँ कोई विज्ञापन नहीं है।",
    updated: UPDATED_HI,
    sections: [
      {
        h: "यदि आप बिना साइन-इन किए साधक का उपयोग करते हैं",
        p: [
          "आप साधक से जो प्रश्न पूछते हैं, वे उत्तर के लिए हमारे सर्वर पर भेजे जाते हैं। बातचीत याद रखने के लिए पिछले कुछ प्रश्न-उत्तर एक यादृच्छिक सत्र-आईडी के साथ एक घंटे तक रखे जाते हैं। प्रश्न आपके नाम के बिना भी दर्ज होते हैं, ताकि हम देख सकें कि लोग किन विषयों पर पूछते हैं और उत्तर बेहतर कर सकें।",
          "कुंडली, मिलान, अंकशास्त्र या मेरा दिन के लिए आप जो जन्म-विवरण देते हैं, वे कुंडली की गणना के लिए हमारे सर्वर पर भेजे जाते हैं और आपके अपने ब्राउज़र में रखे जाते हैं। खाते के बिना वे हमारे सर्वर पर सहेजे नहीं जाते।",
        ],
      },
      {
        h: "यदि आप Google से साइन-इन करते हैं",
        p: [
          "Google हमें आपका नाम, ईमेल पता और प्रोफ़ाइल चित्र बताता है। आपका Google पासवर्ड हम कभी नहीं देखते।",
          "साधक के साथ आपकी बातचीत आपके खाते में सहेजी जाती है ताकि आप उसे फिर खोल सकें, जब तक आप उसे चैट-इतिहास से हटा न दें।",
          "आपके जन्म-विवरण, स्थान और जप-गणना आपके खाते में सहेजे जाते हैं ताकि वे आपके दूसरे उपकरणों पर भी मिलें।",
        ],
      },
      {
        h: "गंगा",
        p: [
          "आप अपने चुने हुए उपनाम से जुड़ते हैं, कभी अपने असली नाम से नहीं, और अपनी चुनी हुई भाषाओं और साधनाओं के साथ। मिलान के लिए हम आपके जन्म-विवरण से निकाले गए मान ही रखते हैं (जैसे चंद्र-राशि का स्वामी, गण और मूलांक), आपकी जन्म-तिथि, समय या स्थान नहीं।",
          "आपके लिखे दीये और पत्र, आपके दिए आशीर्वाद, जिन्हें आपने ब्लॉक किया और जो रिपोर्ट आपने की, वे हम रखते हैं। किसी पत्र की रिपोर्ट होने पर एक मॉडरेटर उसे पढ़कर तय करता है कि क्या करना है।",
        ],
      },
      {
        h: "प्रतिक्रिया, और साइट का उपयोग",
        p: [
          "जब आप प्रतिक्रिया भेजते हैं, तो हम आपका लिखा, आप जिस पृष्ठ पर थे, और किसी उत्तर पर प्रतिक्रिया हो तो वह प्रश्न और उत्तर रखते हैं। साइन-इन होने पर वह आपके नाम और ईमेल के साथ रखी जाती है ताकि हम उत्तर दे सकें।",
          "यह जानने के लिए कि साइट लोगों की मदद करती है या नहीं, आपका ब्राउज़र एक यादृच्छिक विज़िटर-आईडी रखता है, और हम दर्ज करते हैं कि कौन-से पृष्ठ खोले गए और कुछ काम, जैसे कुंडली बनाना या रिपोर्ट डाउनलोड करना। इस रिकॉर्ड में कोई IP पता या नाम नहीं होता। यदि आपका ब्राउज़र Do Not Track भेजता है, तो कुछ भी दर्ज नहीं होता।",
          "दुरुपयोग रोकने के लिए, जैसे थोड़े समय में बहुत अधिक प्रश्न, हमारा सर्वर IP पते कुछ देर के लिए मेमोरी में रखता है।",
        ],
      },
      {
        h: "आपके ब्राउज़र में क्या रहता है",
        p: [
          "आपकी थीम, भाषा, जन्म-विवरण, बातचीत-आईडी और विज़िटर-आईडी आपके ब्राउज़र के स्टोरेज में रहते हैं। साइन-इन करने पर एक कुकी लगती है जो आपको साइन-इन रखती है। हम कोई विज्ञापन या तीसरे पक्ष की ट्रैकिंग कुकी उपयोग नहीं करते।",
          "आपकी कुंडली PDF रिपोर्ट आपके ब्राउज़र के भीतर बनती है और आपके उपकरण पर सहेजी जाती है। वह अपलोड नहीं होती।",
        ],
      },
      {
        h: "आपका डेटा और कौन संसाधित करता है",
        p: [
          "एआई मॉडल Ola Krutrim चलाता है: उत्तर लिखने के लिए आपका प्रश्न और साधक को मिले संबंधित अंश उसे भेजे जाते हैं। साइन-इन Google संभालता है। हमारा डेटाबेस MongoDB Atlas पर है। इनके अलावा हम किसी से डेटा साझा नहीं करते, और उसे कभी बेचते नहीं।",
        ],
      },
      {
        h: "आपके विकल्प",
        p: [
          "आप चैट-इतिहास से कोई भी सहेजी बातचीत हटा सकते हैं, गंगा छोड़ सकते हैं (जिससे आपका उपनाम, दीये, पत्र और ब्लॉक हट जाते हैं), कभी भी साइन-आउट कर सकते हैं, और ब्राउज़र की सेटिंग से उसमें रखी चीज़ें मिटा सकते हैं।",
          "हमारे पास आपके बारे में जो कुछ है, जिसमें आपका खाता और गंगा के दीये और पत्र भी शामिल हैं, उसे देखने, सुधारने या हटवाने के लिए हर पृष्ठ के नीचे दिए \"प्रतिक्रिया भेजें\" से अनुरोध भेजें। पहले साइन-इन करें, ताकि हम जान सकें कि अनुरोध आपका है। हम 30 दिनों के भीतर उत्तर देकर कार्रवाई करेंगे।",
        ],
      },
      {
        h: "आयु, और बदलाव",
        p: [
          "साधक वयस्कों के लिए है। गंगा केवल 18 वर्ष या उससे अधिक आयु के लोगों के लिए है।",
          "यदि हम जो रखते हैं वह बदलता है, तो हम यह पृष्ठ और इसकी तिथि अद्यतन करेंगे।",
        ],
      },
    ],
  },
};

export const TERMS: Record<"en" | "hi", LegalDoc> = {
  en: {
    title: "Terms of use",
    lead: "Sadhak is free to use while we try it out with a first group of people. Using it means you accept these terms.",
    updated: UPDATED_EN,
    sections: [
      {
        h: "What Sadhak is",
        p: [
          "Sadhak is an AI companion, not a guru, astrologer or doctor. Its answers are written by an AI model from published teachings and a library of remedies. It checks every mantra and switch word against that library, but it can still be wrong or incomplete.",
          "Kundli, matching, numerology and daily readings are traditional interpretations, offered for reflection. They are not predictions or guarantees.",
        ],
      },
      {
        h: "Guidance, not advice",
        p: [
          "Nothing on Sadhak is medical, legal, financial or mental-health advice. Remedies such as switch words and Bach flower remedies are offered only as support alongside proper care: never stop, delay or replace a doctor's treatment or medicine because of anything here.",
          "Learn tantra and advanced sadhanas only from a qualified, experienced guru.",
          "If you are in distress or thinking of harming yourself, please talk to someone now. In India call Tele-MANAS on 14416 (free, any hour) or 112 in an emergency. Elsewhere, call your local emergency number.",
        ],
      },
      {
        h: "Using the Ganga",
        p: [
          "The Ganga is for people aged 18 or over. Be kind. Do not share phone numbers, addresses or other contact details; do not ask for or offer money; nothing sexual, abusive or hateful; and no rituals meant to control another person.",
          "We may hold back, remove or stop delivering any diya or letter, and suspend anyone who breaks these rules or makes others feel unsafe.",
        ],
      },
      {
        h: "What you write",
        p: [
          "What you write stays yours. By floating a diya or sending a letter, you allow us to store it and show it to the people the river brings it to. Do not write anything that is not yours to share.",
        ],
      },
      {
        h: "During the trial",
        p: [
          "Sadhak is free during this trial, and nothing on it can be bought. Features may change, and the site may sometimes be unavailable while we improve it.",
          "Your Google account signs you in; keep it secure. Please do not misuse the site, overload it, or try to reach data that is not yours.",
        ],
      },
      {
        h: "Responsibility",
        p: [
          "Sadhak is offered as it is. As far as the law allows, we are not responsible for decisions you make on the basis of its answers or readings. You remain free, and responsible, to use your own judgement.",
          "Questions or concerns? Write to us through Send feedback, at the bottom of every page.",
        ],
      },
    ],
  },
  hi: {
    title: "उपयोग की शर्तें",
    lead: "जब तक हम लोगों के पहले समूह के साथ इसे आज़मा रहे हैं, साधक का उपयोग निःशुल्क है। इसका उपयोग करने का अर्थ है कि आप ये शर्तें स्वीकार करते हैं।",
    updated: UPDATED_HI,
    sections: [
      {
        h: "साधक क्या है",
        p: [
          "साधक एक एआई साथी है, गुरु, ज्योतिषी या डॉक्टर नहीं। इसके उत्तर एक एआई मॉडल प्रकाशित शिक्षाओं और उपायों के संग्रह से लिखता है। यह हर मंत्र और स्विच वर्ड को उस संग्रह से जाँचता है, फिर भी यह गलत या अधूरा हो सकता है।",
          "कुंडली, मिलान, अंकशास्त्र और दैनिक पाठ पारंपरिक व्याख्याएँ हैं, जो चिंतन के लिए दी जाती हैं। ये भविष्यवाणी या गारंटी नहीं हैं।",
        ],
      },
      {
        h: "मार्गदर्शन, सलाह नहीं",
        p: [
          "साधक पर कुछ भी चिकित्सा, कानूनी, वित्तीय या मानसिक-स्वास्थ्य सलाह नहीं है। स्विच वर्ड और बाख फ्लावर रेमेडी जैसे उपाय केवल उचित उपचार के साथ सहारे के रूप में दिए जाते हैं: यहाँ की किसी बात के कारण डॉक्टर का उपचार या दवा कभी न रोकें, न टालें, न बदलें।",
          "तंत्र और उन्नत साधनाएँ केवल योग्य, अनुभवी गुरु से ही सीखें।",
          "यदि आप बहुत परेशान हैं या खुद को नुकसान पहुँचाने का सोच रहे हैं, तो कृपया अभी किसी से बात करें। भारत में टेली-मानस 14416 (निःशुल्क, किसी भी समय) या आपात स्थिति में 112 पर कॉल करें। अन्य देशों में अपना स्थानीय आपात नंबर मिलाएँ।",
        ],
      },
      {
        h: "गंगा का उपयोग",
        p: [
          "गंगा 18 वर्ष या उससे अधिक आयु के लोगों के लिए है। दयालु रहें। फ़ोन नंबर, पता या संपर्क का कोई और विवरण साझा न करें; पैसे न माँगें, न दें; कुछ भी यौन, अपमानजनक या घृणास्पद नहीं; और किसी दूसरे व्यक्ति को वश में करने के अनुष्ठान नहीं।",
          "हम कोई भी दीया या पत्र रोक सकते हैं, हटा सकते हैं या उसे पहुँचाना बंद कर सकते हैं, और नियम तोड़ने वाले या दूसरों को असुरक्षित महसूस कराने वाले किसी भी व्यक्ति को निलंबित कर सकते हैं।",
        ],
      },
      {
        h: "आप जो लिखते हैं",
        p: [
          "आप जो लिखते हैं वह आपका ही रहता है। दीया बहाकर या पत्र भेजकर आप हमें उसे सहेजने और उन लोगों को दिखाने की अनुमति देते हैं जिन तक नदी उसे ले जाती है। जो साझा करना आपका अधिकार नहीं, वह न लिखें।",
        ],
      },
      {
        h: "परीक्षण के दौरान",
        p: [
          "इस परीक्षण के दौरान साधक निःशुल्क है, और इस पर कुछ भी खरीदा नहीं जा सकता। सुविधाएँ बदल सकती हैं, और सुधार के दौरान साइट कभी-कभी उपलब्ध न हो।",
          "आपका Google खाता आपको साइन-इन करता है; उसे सुरक्षित रखें। कृपया साइट का दुरुपयोग न करें, उस पर अनावश्यक भार न डालें, और ऐसे डेटा तक पहुँचने का प्रयास न करें जो आपका नहीं है।",
        ],
      },
      {
        h: "उत्तरदायित्व",
        p: [
          "साधक जैसा है वैसा ही दिया जाता है। कानून जहाँ तक अनुमति देता है, इसके उत्तरों या पाठों के आधार पर लिए गए आपके निर्णयों के लिए हम उत्तरदायी नहीं हैं। अपने विवेक का उपयोग करने के लिए आप स्वतंत्र हैं, और उसके लिए उत्तरदायी भी।",
          "कोई प्रश्न या चिंता? हर पृष्ठ के नीचे दिए \"प्रतिक्रिया भेजें\" से हमें लिखें।",
        ],
      },
    ],
  },
};
