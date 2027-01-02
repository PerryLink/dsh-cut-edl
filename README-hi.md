# dsh-cut-edl

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | **हिन्दी** | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness (DSH 0.4.x)** के लिए क्रॉस-प्लेटफ़ॉर्म रफ़-कट टाइमलाइन और EDL/FCPXML/SRT निर्यातक प्लगइन (Cordis ID: `perrylink-cut-edl`)। नाज़ुक GUI ऑटोमेशन के बिना अनुकूली नॉइज़-फ़्लोर मौन पहचान, तीन गति प्रीसेट, चीनी/अंग्रेज़ी फ़िलर शब्द हटाना और 24/25/30/60fps फ़्रेम-सटीक CMX 3600 EDL, FCPXML 1.10 व SRT निर्यात प्रदान करता है।

## इंस्टॉलेशन

```bash
dsh plugin --profile <name> add dsh-cut-edl
```

- **संगतता**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` डिफ़ॉल्ट PTC मोड के अनुकूल), Node.js `^24.22.3 || >=26.13.1`, शून्य नेटिव निर्भरता।
- **ट्रांसक्रिप्ट संयोजन**: `cut_prune_fillers` से पहले `dsh-avbrief` द्वारा स्थानीय शब्द-स्तरीय टाइमस्टैम्प ट्रांसक्रिप्ट बनाया जा सकता है।

## टूल्स

यह केवल टूल-आधारित प्लगइन है (कोई अलग Web UI नहीं) और 4 स्थानीय टूल पंजीकृत करता है:

| टूल नाम | जोखिम स्तर | विवरण |
| --- | --- | --- |
| `cut_detect_silences` | R0 केवल पठन | dBFS नमूनों के 15वें परसेंटाइल से नॉइज़ फ़्लोर अनुमानित कर `tight` / `natural` / `podcast` प्रीसेट के साथ मौन अंतराल पहचानता है। |
| `cut_prune_fillers` | R0 केवल पठन | शब्द-स्तरीय ट्रांसक्रिप्ट से चीनी/अंग्रेज़ी फ़िलर शब्द पहचानकर हटाने हेतु चिह्नित करता है। |
| `cut_build_timeline` | R0 केवल पठन | `24/25/30/60 fps` पूर्णांक फ़्रेम में कट अंतराल मर्ज कर निरंतर टाइमलाइन बनाता है। |
| `cut_export_edl_xml` | R1 स्थानीय लेखन | लॉसलेस CMX 3600 `.edl`, FCPXML 1.10 `.fcpxml` और पुनः-समयबद्ध `.srt` उपशीर्षक निर्यात करता है। |

## सामान्य उपयोग

1. **मौन व फ़िलर पहचान**: `cut_detect_silences` और `cut_prune_fillers` से अनावश्यक विराम चिह्नित करें।
2. **टाइमलाइन निर्माण**: `cut_build_timeline` से लक्षित FPS पर निरंतर टाइमलाइन तैयार करें।
3. **NLE में आयात**: `cut_export_edl_xml` से प्राप्त फ़ाइलें Premiere Pro, DaVinci Resolve या Final Cut Pro में आयात करें।

## कॉन्फ़िगरेशन

किसी अतिरिक्त प्लगइन कॉन्फ़िगरेशन कुंजी की आवश्यकता नहीं है। सभी 4 टूल इंस्टॉल होते ही उपयोग के लिए तैयार रहते हैं।

## सुरक्षा और गोपनीयता

- **नेटवर्क नीति**: `Plugin Local-Only` / `Egress: Unknown (Host-Managed)`। सारा विश्लेषण और निर्यात स्थानीय व ऑफ़लाइन होता है।
- **गैर-विनाशकारी सीमा**: मूल मीडिया को कभी संशोधित या री-एनकोड नहीं करता और न ही किसी GUI प्रक्रिया में हस्तक्षेप करता है।

## दस्तावेज़ और लाइसेंस

- चीनी मार्केट विवरण: [docs/MARKET-zh.md](docs/MARKET-zh.md)
- अंग्रेज़ी मार्केट विवरण: [docs/MARKET-en.md](docs/MARKET-en.md)
- स्क्रीनशॉट योजना: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- लाइसेंस: Apache-2.0 (विवरण के लिए [LICENSE](LICENSE) देखें)
