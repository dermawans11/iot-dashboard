import React, { useState, useEffect } from 'react';
import { database } from './firebaseConfig';
import { ref, onValue } from 'firebase/database';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Wifi, WifiOff, Activity, Wind, Gauge, Cpu, Zap, Database } from 'lucide-react';
import './App.css';

// ==================== FUNGSI KLASIFIKASI (WARNA TAJAM) ====================
const getClassification = (value) => {
  if (value <= 287.75) {
    return { 
      label: 'NORMAL', 
      color: '#4ade80', // Neon Green
      desc: 'Tidak Ada Kebocoran',
      glow: '0 0 20px #4ade80'
    };
  }
  if (value <= 599.75) {
    return { 
      label: 'WASPADA', 
      color: '#facc15', // Neon Yellow
      desc: 'Terdeteksi Gas Rendah',
      glow: '0 0 20px #facc15'
    };
  }
  return { 
    label: 'BAHAYA', 
    color: '#f87171', // Neon Red
    desc: 'Bahaya!Kebocoran Gas',
    glow: '0 0 30px #f87171'
  };
};


// ==================== COMPONENT: NEON GAUGE (Ukuran Disesuaikan) ====================
const NeonGauge = ({ value, classification }) => {
  // Jari-jari dan ukuran kanvas diperkecil agar lebih proporsional
  const radius = 90; // Sebelumnya 100
  const width = 220; // Sebelumnya 300
  const height = 220; // Sebelumnya 260
  const center = width / 2; // Titik tengah (110)

  const percentage = Math.min((value / 1000) * 100, 100);
  const dashArray = 2 * Math.PI * radius;
  const dashOffset = dashArray - (percentage / 100) * dashArray * 0.75; // Semi-circle 75%

  return (
    <div className="gauge-container" style={{ padding: '10px 0' }}> {/* Tambah padding sedikit */}
      <div className="glow-bg" style={{ background: `radial-gradient(circle at center, ${classification.color}15 0%, transparent 60%)` }}></div>
      
      {/* Ukuran SVG dan viewBox diperkecil */}
      <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
        
        {/* Track (Background Line) */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke="#333" strokeWidth="14" 
                strokeLinecap="round" strokeDasharray={dashArray * 0.75} 
                transform={`rotate(135 ${center} ${center})`} />
        
        {/* Value (Colored Line) */}
        <circle cx={center} cy={center} r={radius} fill="none" stroke={classification.color} 
                strokeWidth="14" strokeLinecap="round" 
                strokeDasharray={dashArray * 0.75} strokeDashoffset={dashOffset} 
                transform={`rotate(135 ${center} ${center})`} 
                style={{ transition: 'stroke-dashoffset 0.8s ease', filter: `drop-shadow(${classification.glow})` }} />

        {/* Text Value - Posisi Y disesuaikan ulang */}
        <text x={center} y={center + 5} textAnchor="middle" fill="#fff" fontSize="42" fontWeight="bold" style={{ fontFamily: 'Rajdhani' }}>
          {value}
        </text>
        <text x={center} y={center + 25} textAnchor="middle" fill="#94a3b8" fontSize="12" letterSpacing="2">
          PPM GAS
        </text>
        
        {/* Status Text - Posisi Y disesuaikan ulang */}
        <text x={center} y={center + 60} textAnchor="middle" fill={classification.color} fontSize="18" fontWeight="bold" letterSpacing="1">
          {classification.label}
        </text>
      </svg>
    </div>
  );
};

// ==================== MAIN COMPONENT ====================
export default function App() {
  const [data, setData] = useState({
    val: 0, norm: 0, status: 'AMAN', level: 0, id: 'MQ2-ESP', time: new Date()
  });
  const [stats, setStats] = useState({ count: 0, avg: 0, max: 0 });
  const [dist, setDist] = useState({ aman: 0, waspada: 0, bahaya: 0 });
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const dbRef = ref(database, 'latest');
    return onValue(dbRef, (snap) => {
      const d = snap.val();
      if (d) {
        setOnline(true);
        const val = d.rawValue || 0;
        const cls = d.classification || 'SAFE';
        
        setData({
          val: val,
          norm: d.normalizedValue || 0,
          status: cls,
          level: d.level || 0,
          id: d.sensor_id || 'MQ2-ESP32',
          time: new Date()
        });

        // Update Stats & Distribution logic (Simplified)
        setStats(p => ({
          count: p.count + 1,
          max: Math.max(p.max, val),
          avg: Math.floor((p.avg * p.count + val) / (p.count + 1))
        }));

        setDist(p => ({
          ...p,
          aman: cls === 'SAFE' ? p.aman + 1 : p.aman,
          waspada: cls === 'WARNING' ? p.waspada + 1 : p.waspada,
          bahaya: cls === 'DANGER' ? p.bahaya + 1 : p.bahaya
        }));
      } else {
        setOnline(false);
      }
    });
  }, []);

  const currentClass = getClassification(data.val);

  // Data Pie Chart
  const pieData = [
    { name: 'Aman', value: dist.aman, color: '#4ade80' },
    { name: 'Waspada', value: dist.waspada, color: '#facc15' },
    { name: 'Bahaya', value: dist.bahaya, color: '#f87171' }
  ].filter(x => x.value > 0);

  return (
    <div className="dashboard-container">
      
      {/* 1. HEADER */}
      <div className="grid-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          <div style={{ background: '#0891b2', padding: '10px', borderRadius: '10px' }}>
            <Wind color="white" size={28} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 700, letterSpacing: '1px' }}>SYSTEM DETEKSI KEBOCORAN GAS</h1>
            <span style={{ color: '#06b6d4', fontSize: '0.8rem', fontFamily: 'JetBrains Mono' }}>INTELLIGENT IoT SENSOR V1.0</span>
          </div>
        </div>
        
        <div className={`status-badge ${online ? 'text-neon-green' : 'text-neon-red'}`} style={{ background: online ? '#064e3b' : '#450a0a' }}>
          {online ? <Wifi size={18} /> : <WifiOff size={18} />}
          {online ? 'SYSTEM ONLINE' : 'DISCONNECTED'}
        </div>
      </div>

      {/* 2. TOP STATS (4 Kolom Rata) */}
      <div className="grid-stats">
        <div className="card">
          <div className="card-title">Total Data Masuk</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-value-big text-neon-cyan">{stats.count}</span>
            <Activity color="#22d3ee" size={32} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">Rata-Rata (Avg)</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-value-big text-neon-green">{stats.avg}</span>
            <span style={{ fontSize: '0.8rem', color: '#666' }}>PPM</span>
          </div>
        </div>
        <div className="card">
          <div className="card-title">Puncak Tertinggi</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="text-value-big text-neon-red">{stats.max}</span>
            <Zap color="#f87171" size={32} />
          </div>
        </div>
        <div className="card">
          <div className="card-title">Waktu Update</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              {data.time.toLocaleTimeString('id-ID', { hour12: false })}
            </span>
            <div className="status-badge" style={{ fontSize: '0.7rem', background: '#333' }}>WIB</div>
          </div>
        </div>
      </div>

      {/* 3. MAIN CONTENT (3 Kolom: Kiri, Tengah, Kanan) */}
      <div className="grid-main">
        
        {/* KIRI: Distribusi Pie Chart */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="card-title" style={{ width: '100%', textAlign: 'left' }}>Analisis Klasifikasi</div>
          <div style={{ width: '100%', height: '200px', marginTop: '20px' }}>
            {pieData.length > 0 ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pieData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value" stroke="none">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#000', border: '1px solid #333', borderRadius: '8px' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ textAlign: 'center', color: '#666', marginTop: '80px' }}>Menunggu Data...</div>
            )}
          </div>
          {/* Legend Manual agar tidak tumpang tindih */}
          <div style={{ width: '100%', marginTop: 'auto' }}>
            {pieData.map((d, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.9rem' }}>
                <span style={{ color: d.color }}>● {d.name}</span>
                <span>{d.value} Data</span>
              </div>
            ))}
          </div>
        </div>

        {/* TENGAH: Gauge Utama (Paling Besar) */}
        <div className="card" style={{ textAlign: 'center', border: `1px solid ${currentClass.color}` }}>
          <h2 style={{ color: '#fff', fontSize: '1.2rem', marginBottom: '5px' }}>KONDISI REAL-TIME</h2>
          
        <p style={{ 
         color: currentClass.color, 
         fontSize: '1.8rem',          /* Diperbesar (tadinya 1rem) agar mengisi ruang kosong */
          fontWeight: 'bold',          /* Tebal */
          textTransform: 'uppercase',  /* Huruf Kapital Semua */
          letterSpacing: '2px', 
          marginBottom: '5px',         /* Jarak ke bawah dikurangi agar lebih dekat dengan Gauge */
          marginTop: '5px',
          textShadow: `0 0 20px ${currentClass.color}` /* Efek Glowing pada teks */
        }}>
        {currentClass.desc}
        </p>
       {/* ----------------------------- */}
  
       <NeonGauge value={data.val} classification={currentClass} />
  
        <div style={{ marginTop: '20px', padding: '10px', background: '#111', borderRadius: '8px', border: '1px solid #333' }}>
       <span style={{ color: '#666', fontSize: '0.8rem' }}>STATUS SYSTEM:</span> <span style={{ color: '#fff' }}>ACTIVE MONITORING</span>
       </div>
      </div>

        {/* KANAN: Detail Teknis */}
        <div className="card">
          <div className="card-title">Parameter Teknis</div>
          
          <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span style={{ fontSize: '0.9rem', color: '#888' }}>Nilai Normalisasi</span>
                <span style={{ color: '#fff', fontWeight: 'bold' }}>{data.norm.toFixed(1)}%</span>
              </div>
              <div style={{ width: '100%', background: '#333', height: '6px', borderRadius: '3px' }}>
                <div style={{ width: `${data.norm}%`, background: '#06b6d4', height: '100%', borderRadius: '3px', transition: 'width 0.5s' }}></div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: '#111', padding: '10px', borderRadius: '10px' }}>
              <Cpu size={24} color="#a855f7" />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#888' }}>MIKROKONTROLER</div>
                <div style={{ color: '#fff' }}>ESP32 DevKit V1</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: '#111', padding: '10px', borderRadius: '10px' }}>
              <Database size={24} color="#eab308" />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#888' }}>DECISION TREE</div>
                <div style={{ color: '#fff' }}>Node Level: {data.level}</div>
              </div>
            </div>
            
             <div style={{ display: 'flex', alignItems: 'center', gap: '15px', background: '#111', padding: '10px', borderRadius: '10px' }}>
              <Wind size={24} color="#64748b" />
              <div>
                <div style={{ fontSize: '0.7rem', color: '#888' }}>SENSOR ID</div>
                <div style={{ color: '#fff' }}>{data.id}</div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}