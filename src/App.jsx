import React, { useState, useEffect } from "react";
import Prayer from "./prayer";
import AOS from "aos"
import "aos/dist/aos.css";

function App() {
  useEffect(() => {
    AOS.init({ duration: 1500 }); 
  }, []);

  const times = {
    cairo: { fajr: "4:58 AM", dhuhr: "12.56 PM", asr: "4:31 PM", maghrib: "7:23 PM", isha: "8:44 PM" },
    alex: { fajr: "5:01 AM", dhuhr: "1:02 PM", asr: "4:38 PM", maghrib: "7:30 PM", isha: "8:51 PM" },
    giza: { fajr: "4:52 AM", dhuhr: "1:03 PM", asr: "4:33 PM", maghrib: "7:23 PM", isha: "8:43 PM" },
    Daqahliyya: { fajr: "4:55 AM", dhuhr: "12:56 PM", asr: "4:32 PM", maghrib: "7:24 PM", isha: "8:45 PM" },
    Asyut: { fajr: "5:04 AM", dhuhr: "12:57 PM", asr: "4:28 PM ", maghrib: "7:21 PM", isha: "8:39 PM" },
    qalyubia: { fajr: "4:58 AM", dhuhr: "12:58 PM", asr: "4:31 PM", maghrib: "7:24 PM ", isha: "8:45 PM" },
    Sohag: { fajr: "5:03 AM", dhuhr: "12:55 PM", asr: "4:26 PM", maghrib: "7:18 PM", isha: "8:36 PM" },
  };

  const [city, setCity] = useState("cairo");

  return (
    <section>
      <h1 className="tt" data-aos="fade-down">
~  أوقات الصلاة ~
      </h1>

      <div className="cont" data-aos="fade-up">
        <div className="top">
          <div className="city">
            <h3>المدينه</h3>
            <select value={city} onChange={(e) => setCity(e.target.value)}>
              <option value="cairo">القاهره</option>
              <option value="alex">الاسكندريه</option>
              <option value="giza">الجيزه</option>
              <option value="qalyubia">القليوبيه</option>
              <option value="Asyut">اسيوط</option>
              <option value="Sohag">سوهاج</option>
              <option value="Daqahliyya">الدقهليه</option>
            </select>
          </div>

          <div className="data">
            <h3>التاريخ</h3>
            <h4>27-08-2025</h4>
          </div>
        </div>

        <Prayer name= "الفجر" time={times[city].fajr} />
        <Prayer name="الظهر" time={times[city].dhuhr} />
        <Prayer name="العصر" time={times[city].asr} />
        <Prayer name="المغرب" time={times[city].maghrib} />
        <Prayer name="العشاء" time={times[city].isha} />
      </div>
    </section>
  );
}

export default App;
