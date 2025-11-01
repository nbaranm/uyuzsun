import React, { useEffect, useState } from "react";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, serverTimestamp } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBaDfLnmlGoKNaLXRRG5ssZQW9aJSVxHzQ",
  authDomain: "uyuzsun-blog.firebaseapp.com",
  projectId: "uyuzsun-blog",
  storageBucket: "uyuzsun-blog.firebasestorage.app",
  messagingSenderId: "617590014447",
  appId: "1:617590014447:web:dfca5bc3ccb664e857b61a",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

function violatesHeuristics(text) {
  if (!text) return "Boş gönderi";
  const t = text.trim();
  if (t.length < 11) return "Biraz daha detay ekle";
  if (t.length > 600) return "600 karakteri geçme";
  if (/@|https?:\/\/|www\.|\d{10,}/i.test(t)) return "İsim, @, link veya telefon yok";
  return null;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      if (u) setUser(u);
      else signInAnonymously(auth);
    });
    return () => unsub();
  }, []);

  async function submitPost(e) {
    e.preventDefault();
    setMsg("");

    const err = violatesHeuristics(text);
    if (err) { setMsg(err); return; }
    if (!user) { setMsg("Anonim oturum yok, sayfayı yenile."); return; }

    try {
      await addDoc(collection(db, "posts"), {
        text: text.trim(),
        created_at: serverTimestamp(),
        owner_uid: user.uid,
        tags: []
      });
      setText("");
      setMsg("Gönderin alındı.");
    } catch (e) {
      setMsg("Kaydederken hata: " + (e?.message || e));
    }
  }

  return (
    <div style={{padding: 24, fontFamily: "system-ui", maxWidth: 720, margin: "0 auto"}}>
      <h1>uyuzsun — minimal sürüm</h1>
      <p>11–600 karakter. İsim, @, link, telefon yok.</p>

      <form onSubmit={submitPost} style={{marginTop: 12}}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Örn: Market kasasında sıra beklerken önüme geçilmesi."
          maxLength={600}
          style={{width:"100%", height:120, padding:12}}
        />
        <div style={{marginTop:8}}>
          <button type="submit" style={{padding:"8px 16px"}}>Gönder</button>
        </div>
      </form>

      {msg && <p style={{marginTop:10}}>{msg}</p>}
    </div>
  );
}
