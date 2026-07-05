import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaYoutube, FaExternalLinkAlt } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

// Curated, real, verifiable Marathi farming videos (drip irrigation series -
// a topic almost every smallholder benefits from). Video IDs were confirmed
// via search rather than invented.
const featuredVideos = [
  { id: '5j74V8SsOTE', title: 'ठिबक सिंचन सविस्तर माहिती - भाग १ (Drip Irrigation Explained - Part 1)' },
  { id: 'Z_nctGfipIo', title: 'ठिबक सिंचनाची संपूर्ण माहिती व अनुदान (Drip Irrigation & Subsidy Guide)' },
  { id: 'K79hYa8YXYk', title: 'ठिबक सिंचनाचे फायदे, खर्च व अनुदान (Benefits, Cost, Subsidy - Eng Subtitles)' },
];

// Real, active Marathi/Hindi farming YouTube channels worth following.
const recommendedChannels = [
  { name: 'BharatAgri Marathi', desc: 'महाराष्ट्रातील शेतकऱ्यांसाठी पीक सल्ला व नवीन तंत्रज्ञान', url: 'https://www.youtube.com/channel/UCG0EX7SaOF6U6Rz4h0vqTig' },
  { name: 'आपली शेती', desc: 'कीड नियंत्रण व सेंद्रिय शेती माहिती मराठीत', url: 'https://www.youtube.com/channel/UCTy5MrBAdHaTvwEWiCAvCGA' },
  { name: 'शेती मराठी जग', desc: 'माती, हवामान व पीक व्यवस्थापनावरील व्हिडिओ', url: 'https://www.youtube.com/channel/UClvCkJ15QaZoRVR86IYMbgA' },
  { name: 'Technical Farming (Hindi)', desc: 'उन्नत तकनीक और सफल किसानों की कहानियाँ', url: 'https://www.youtube.com/technicalfarming' },
];

// Original, short educational tips (written for AgroTrack - not copied from any source).
const tipsMr = [
  { title: 'मृदा परीक्षण', body: 'दर २-३ वर्षांनी माती परीक्षण करा. योग्य खत मात्रा ठरवण्यासाठी हे सर्वात स्वस्त व प्रभावी साधन आहे.' },
  { title: 'पीक फेरपालट', body: 'दरवर्षी एकाच जमिनीत एकच पीक घेणे टाळा. कडधान्य व अन्नधान्य आलटून-पालटून घेतल्यास जमिनीची सुपीकता टिकते.' },
  { title: 'ठिबक सिंचन', body: 'पारंपरिक पाटपाण्यापेक्षा ठिबक सिंचनाने ३०-५०% पाण्याची बचत होते व उत्पादनही वाढते.' },
  { title: 'हवामान अंदाज', body: 'पेरणीपूर्वी व फवारणीपूर्वी स्थानिक हवामान खात्याचा अंदाज तपासा, अचानक पावसाने नुकसान टाळता येते.' },
];

const tipsHi = [
  { title: 'मिट्टी परीक्षण', body: 'हर 2-3 साल में मिट्टी की जांच कराएं। सही उर्वरक मात्रा तय करने का यह सबसे सस्ता तरीका है।' },
  { title: 'फसल चक्र', body: 'हर साल एक ही जमीन पर एक ही फसल न लगाएं। दलहन और अनाज को बदल-बदल कर लगाने से मिट्टी उपजाऊ बनी रहती है।' },
  { title: 'ड्रिप सिंचाई', body: 'पारंपरिक सिंचाई की तुलना में ड्रिप सिंचाई से 30-50% पानी की बचत होती है और उपज भी बढ़ती है।' },
  { title: 'मौसम पूर्वानुमान', body: 'बुवाई और छिड़काव से पहले स्थानीय मौसम पूर्वानुमान जरूर देखें, अचानक बारिश से होने वाला नुकसान टाला जा सकता है।' },
];

export default function KrishiGyan() {
  const { t, i18n } = useTranslation();
  const [activeVideo, setActiveVideo] = useState(featuredVideos[0]);
  const tips = i18n.language === 'hi' ? tipsHi : tipsMr;

  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content">
        <Topbar title="कृषी ज्ञान · Krishi Gyan" />

        <div className="card fade-in-up" style={{ marginBottom: 20 }}>
          <div className="video-embed-wrapper">
            <iframe
              key={activeVideo.id}
              src={`https://www.youtube.com/embed/${activeVideo.id}`}
              title={activeVideo.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <h3 style={{ marginBottom: 4 }}>{activeVideo.title}</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {featuredVideos.map((v) => (
              <button
                key={v.id}
                className={v.id === activeVideo.id ? 'btn btn-primary' : 'btn btn-outline'}
                style={{ fontSize: 12, padding: '8px 12px' }}
                onClick={() => setActiveVideo(v)}
              >
                <FaYoutube /> {v.title.split('(')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        <h3>शेतीच्या टिप्स · Farming Tips</h3>
        <div className="card-grid">
          {tips.map((tip) => (
            <div className="tip-card" key={tip.title}>
              <h4 style={{ margin: '0 0 8px' }}>{tip.title}</h4>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5 }}>{tip.body}</p>
            </div>
          ))}
        </div>

        <h3 style={{ marginTop: 24 }}>शिफारस केलेले चॅनेल्स · Recommended Channels</h3>
        <div className="card fade-in-up">
          {recommendedChannels.map((ch) => (
            <a key={ch.name} href={ch.url} target="_blank" rel="noreferrer" className="channel-card" style={{ marginBottom: 10 }}>
              <FaYoutube color="#dc2626" size={22} />
              <div style={{ flex: 1 }}>
                <strong>{ch.name}</strong>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--text-muted)' }}>{ch.desc}</p>
              </div>
              <FaExternalLinkAlt size={12} color="var(--text-muted)" />
            </a>
          ))}
        </div>
      </main>
    </div>
  );
}
